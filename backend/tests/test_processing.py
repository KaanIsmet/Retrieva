from datetime import UTC, datetime
from types import SimpleNamespace

import pytest
from fastapi import HTTPException

from models.user import MONTHLY_CALLS, default_calls_reset_at
from services.allowance import sync_allowance
from services.document_processing import chunk, index_stored_file, load_text


def test_chunk_steps_forward_by_size_minus_overlap():
    text = "abcdefghijklmnopqrstuvwxyz"
    parts = chunk(text, size=10, overlap=2)

    assert parts[0] == "abcdefghij"
    assert parts[1] == "ijklmnopqr"
    assert parts[-1].endswith("z")
    assert all(parts)


def test_chunk_drops_blank_pieces():
    assert chunk("   \n\t  ", size=4, overlap=1) == []


def test_load_text_decodes_plain_bytes():
    assert load_text(b"shipped the API") == "shipped the API"
    assert load_text(b"bad \xff byte") == "bad  byte"


def test_index_rejects_blank_extract():
    with pytest.raises(HTTPException) as exc:
        index_stored_file(None, SimpleNamespace(extracted_text="  \n"))

    assert exc.value.status_code == 422
    assert exc.value.detail == "No text could be read from the file"


def test_december_allowance_resets_in_january():
    now = datetime(2026, 12, 11, tzinfo=UTC)
    assert default_calls_reset_at(now) == datetime(2027, 1, 1, tzinfo=UTC)


def test_allowance_refills_after_the_reset_instant():
    user = SimpleNamespace(
        calls_remaining=2,
        calls_reset_at=datetime(2026, 1, 1, tzinfo=UTC),
    )

    sync_allowance(user, now=datetime(2026, 2, 2, tzinfo=UTC))

    assert user.calls_remaining == MONTHLY_CALLS
    assert user.calls_reset_at == datetime(2026, 3, 1, tzinfo=UTC)


def test_allowance_keeps_the_balance_before_reset():
    reset_at = datetime(2026, 4, 1, tzinfo=UTC)
    user = SimpleNamespace(calls_remaining=7, calls_reset_at=reset_at)

    sync_allowance(user, now=datetime(2026, 3, 20, tzinfo=UTC))

    assert user.calls_remaining == 7
    assert user.calls_reset_at == reset_at


def test_naive_reset_is_treated_as_utc():
    user = SimpleNamespace(calls_remaining=1, calls_reset_at=datetime(2020, 1, 1))

    sync_allowance(user, now=datetime(2026, 5, 5, tzinfo=UTC))

    assert user.calls_remaining == MONTHLY_CALLS
