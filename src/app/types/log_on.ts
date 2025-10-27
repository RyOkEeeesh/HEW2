type log_on = {
    username: string
    email: string
    password: string
    confirm_pwd: string
}

type log_in = Pick<log_on, "username" | "email" | "password">
