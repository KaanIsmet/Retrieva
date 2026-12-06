import uuid
from datetime import datetime, timedelta, timezone

from fastapi import HTTPException, status
from sqlalchemy import delete, func, select
from sqlalchemy.orm import Session

from models.call_event import CallEvent
from models.user import MONTHLY_CALLS, User, default_calls_reset_at

BURST_LIMIT = 5
BURST_WINDOW = timedelta(minutes=1)
_MONTHS = (
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
)


def sync_allowance(user: User, now: datetime | None = None) -> None:
    current = now or datetime.now(timezone.utc)
    reset_at = user.calls_reset_at
    if reset_at is not None and reset_at.tzinfo is None:
        reset_at = reset_at.replace(tzinfo=timezone.utc)
    if reset_at is None or current >= reset_at:
        user.calls_remaining = MONTHLY_CALLS
        user.calls_reset_at = default_calls_reset_at(current)


def _reset_label(reset_at: datetime) -> str:
    return f"{_MONTHS[reset_at.month - 1]} {reset_at.day}, {reset_at.year}"


def reserve_call(db: Session, user: User) -> tuple[User, int]:
    now = datetime.now(timezone.utc)
    locked = db.scalar(select(User).where(User.id == user.id).with_for_update())
    if locked is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Session expired",
        )

    sync_allowance(locked, now)
    db.execute(
        delete(CallEvent).where(
            CallEvent.user_id == locked.id,
            CallEvent.created_at < now - timedelta(minutes=2),
        )
    )
    recent = db.scalar(
        select(func.count())
        .select_from(CallEvent)
        .where(
            CallEvent.user_id == locked.id,
            CallEvent.created_at >= now - BURST_WINDOW,
        )
    )
    if (recent or 0) >= BURST_LIMIT:
        db.commit()
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Too many requests. Wait a minute and try again.",
            headers={"Retry-After": "60"},
        )
    if locked.calls_remaining < 1:
        detail = (
            f"You have used all {MONTHLY_CALLS} calls this month. "
            f"They reset on {_reset_label(locked.calls_reset_at)}."
        )
        db.commit()
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail=detail,
        )

    locked.calls_remaining -= 1
    event = CallEvent(user_id=locked.id, created_at=now)
    db.add(event)
    db.flush()
    event_id = event.id
    db.commit()
    db.refresh(locked)
    return locked, event_id


def release_credit(db: Session, user_id: uuid.UUID, event_id: int | None = None) -> User:
    user = db.scalar(select(User).where(User.id == user_id).with_for_update())
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Session expired",
        )
    user.calls_remaining += 1
    if user.calls_remaining > MONTHLY_CALLS:
        user.calls_remaining = MONTHLY_CALLS
    if event_id is not None:
        event = db.get(CallEvent, event_id)
        if event is not None:
            db.delete(event)
    db.commit()
    db.refresh(user)
    return user
