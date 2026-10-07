from fastapi import Depends, HTTPException
from .auth import get_current_user

def require_roles(*roles):
    def dependency(user=Depends(get_current_user)):
        if user.role not in roles:
            raise HTTPException(403, f"Role {user.role} is not permitted for this action")
        return user
    return dependency
