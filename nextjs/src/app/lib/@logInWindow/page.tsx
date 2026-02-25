"use client";
import { X } from "lucide-react";
import { Dispatch, SetStateAction, useState } from "react";
import { useForm } from "react-hook-form";
import { signIn as nextAuthSignIn } from "next-auth/react";
import { signUp } from "@/app/actions/auth/signup";
import { Box, Flex, Text, Button } from "@chakra-ui/react";

interface login {
  email: string;
  password: string;
}

export default function SignInWindow({
  isClose,
}: {
  isClose: Dispatch<SetStateAction<boolean>>;
}) {
  const [resError, setResError] = useState<string | undefined>();

  const { register, handleSubmit, getValues } = useForm<login>();

  const onLogin = async (data: login) => {
    setResError(undefined);
    const { email, password } = data;

    const res = await nextAuthSignIn("credentials", {
      email,
      password,
      redirect: false,
    });
    if (res?.error) setResError("メールアドレスかパスワードが違います");
    else isClose(false);
  };

  const onSignUp = async (data: login) => {
    setResError(undefined);
    const { email, password } = data;
    const res = await signUp({ email, password });
    if (res) setResError(res);
    else await onLogin(data);
  };

  return (
    <Box
      position="absolute"
      top={0}
      zIndex={50}
      display="flex"
      h="100vh"
      w="full"
      flexDir="column"
      alignItems="center"
      justifyContent="center"
      bg="blackAlpha.300"
      backdropFilter="blur(4px)"
      onClick={() => {
        isClose(false);
      }}
    >
      <Flex
        position="relative"
        direction="column"
        justify="space-between"
        borderRadius="2xl"
        bg="#F5F6F2"
        filter="drop-shadow(0 25px 25px rgb(0 0 0 / 0.15))"
        minW="96"
        minH="96"
        onClick={(e) => {
          e.stopPropagation();
        }}
      >
        <Box
          position="absolute"
          top={1}
          right={1}
          cursor="pointer"
          onClick={() => {
            isClose(false);
          }}
        >
          <X size={40} color="#FF6868" />
        </Box>
        <Flex w="full" flexDir="column" alignItems="center" justifyContent="center" pt={10}>
          <Text fontSize="xl">ログインまたはサインアップ</Text>
          {
            // Error message
            resError == undefined ? null : (
              <Text px={5} color="#fc4f4f">{resError}</Text>
            )
          }
        </Flex>
        <Box as="form" className="loginText" onSubmit={(e: React.FormEvent) => e.preventDefault()}>
          <input
            type="email"
            placeholder="メールアドレス"
            {...register("email")}
          />
          <input
            type="password"
            placeholder="パスワード"
            {...register("password")}
          />
          <Flex w="90%" gap={5}>
            <Button
              type="button"
              h={10}
              w="90%"
              borderRadius="full"
              bg="#FFAE46"
              color="#F5F6F2"
              transition="all 0.2s ease-in-out"
              _hover={{ bg: "#814800" }}
              onClick={handleSubmit(onSignUp)}
            >
              新規登録
            </Button>
            <Button
              type="button"
              h={10}
              w="90%"
              borderRadius="full"
              bg="#FFAE46"
              color="#F5F6F2"
              transition="all 0.2s ease-in-out"
              _hover={{ bg: "#814800" }}
              onClick={handleSubmit(onLogin)}
            >
              ログイン
            </Button>
          </Flex>
        </Box>
      </Flex>
    </Box>
  );
}
