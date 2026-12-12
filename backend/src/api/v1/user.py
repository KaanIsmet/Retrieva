import secrets
import sys
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException, Response, status
from pwdlib import PasswordHash
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from database import get_db
from models.AuthSession import AuthSession
from models.user import User
from schemas.user import UserAccount, UserCreate, UserLogin, UserRead, UserResponse
from services.allowance import sync_allowance
from services.auth import get_current_user

user_router = APIRouter(prefix="/user", tags=["user"])
password_hash = PasswordHash.recommended()


@user_router.post("/", response_model=UserAccount, status_code=status.HTTP_201_CREATED)
def register_user(user: UserCreate, db: Session = Depends(get_db)) -> User:
    db_user = User(
        username=user.username,
        email=user.email,
        hashed_password=password_hash.hash(user.password),
    )
    db.add(db_user)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A user with that username or email already exists",
        ) from None
    db.refresh(db_user)
    return db_user


@user_router.get("/", response_model=list[UserResponse])
def get_users(db: Session = Depends(get_db)) -> list[UserResponse]:

    users = db.scalars(select(User).order_by(User.id)).all()
    return [UserResponse(username=user.username, email=user.email) for user in users if user is not None]

@user_router.get("/me", response_model=UserAccount)
def get_me(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> User:
    sync_allowance(current_user)
    db.commit()
    db.refresh(current_user)
    return current_user

@user_router.get("/{id}", response_model=UserRead)
def get_user(user_id, db: Session = Depends(get_db)) -> User:
    user = db.get(User, user_id)
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Unable to find user by id"
        )
    return user


@user_router.post("/login", response_model=UserAccount)
def login_user(credentials: UserLogin, response: Response, db: Session = Depends(get_db)) -> User:

    user = db.scalar(select(User).where(User.username == credentials.username))
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid username or password"
        )
    if not password_hash.verify(credentials.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid username or password"
        )
    sync_allowance(user)
    token = secrets.token_urlsafe(32)
    db.add(AuthSession(token=token, user_id=user.id, expires_at=datetime.now(timezone.utc) + timedelta(days=30)))
    db.commit()
    db.refresh(user)
    response.set_cookie(
        secure=True,
        samesite="none",
        # Starlette rejects Partitioned cookies before Python 3.14.
        partitioned=sys.version_info >= (3, 14),
        key="session",
        value=token,
        httponly=True,
    )

    return user