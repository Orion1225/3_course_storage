import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";

import { useAuth } from "@/modules/session";

// Выход из системы: данные прошлого пользователя не должны остаться в кэше
export const useLogout = () => {
  const { logout } = useAuth();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return async () => {
    await logout();
    queryClient.clear();
    navigate("/login", { replace: true });
  };
};

// Кнопка «Выйти» в шапке (имя пользователя видно во всплывающей подсказке)
export const UserInfo = () => {
  const { user } = useAuth();
  const handleLogout = useLogout();

  if (user === undefined) {
    return;
  }

  return (
    <button
      type="button"
      className="hb-logout"
      onClick={handleLogout}
      title={user.login}
    >
      Выйти
    </button>
  );
};
