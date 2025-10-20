type LogOn = {
    username: string;
    email: string;
    password: string;
    confirmPWD: string;
};

type LogINn = Pick<LogOn, "username" | "email" | "password">;
