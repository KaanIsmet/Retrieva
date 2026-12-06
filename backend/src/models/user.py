from datetime import datetime, timezone
from sqlalchemy import DateTime, Integer, String, UUID, text
from sqlalchemy.orm import Mapped, mapped_column
from database import Base
import uuid

MONTHLY_CALLS = 30


def default_calls_reset_at(now: datetime | None = None) -> datetime:
    current = now or datetime.now(timezone.utc)
    if current.tzinfo is None:
        current = current.replace(tzinfo=timezone.utc)
    year = current.year + (1 if current.month == 12 else 0)
    month = 1 if current.month == 12 else current.month + 1
    return datetime(year, month, 1, tzinfo=timezone.utc)


class User(Base):
    __tablename__ = "users"

    id: Mapped[uuid.UUID] = mapped_column(UUID, primary_key=True, default=uuid.uuid4)
    username: Mapped[str] = mapped_column(String, unique=True, nullable=False)
    email: Mapped[str] = mapped_column(String, unique=True, nullable=False)
    hashed_password: Mapped[str] = mapped_column(String(255), nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )
    calls_remaining: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=MONTHLY_CALLS,
        server_default=text(str(MONTHLY_CALLS)),
    )
    calls_reset_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=default_calls_reset_at,
    )

    @property
    def calls_limit(self) -> int:
        return MONTHLY_CALLS