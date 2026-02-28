import {
  FormControl,
  FormLabel,
  Input,
  Stack,
  Button,
  Heading,
  useColorModeValue,
  VStack,
  Flex,
  useToast,
  FormErrorMessage,
} from "@chakra-ui/react";
import { yupResolver } from "@hookform/resolvers/yup";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import ROUTES from "src/constants/routes";
import { useAdminLoginMutation } from "src/redux/api/adminAuthApi";
import { setCredential, storeTokens } from "src/redux/state/reducers/authReducer";
import { object, string } from "yup";

const validationSchema = object({
  email: string().required("Email is required").email("Email is invalid"),
  password: string()
    .required("Password is required")
    .min(1, "Password must be at least 6 characters")
    .max(255, "Password must be at most 255 characters"),
});

const AdminLogin = () => {
  const [adminLogin, { error, isLoading }] = useAdminLoginMutation();
  const {
    handleSubmit,
    register,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(validationSchema),
  });

  const toast = useToast();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const onSubmit = async (values) => {
    const { email, password } = values;
    try {
      const data = await adminLogin({ email, password }).unwrap();
      const { access_token, refresh_token, user } = data.data;
      dispatch(storeTokens({ access_token, refresh_token }));
      dispatch(setCredential({ user }));
      const timeout = setTimeout(() => {
        toast({
          title: "Success",
          description: "You have successfully logged in as admin.",
          status: "success",
        });
        // Navigate based on role
        if (user.role === "ADMIN") {
          navigate(ROUTES.admin);
        } else if (user.role === "COMPANY_ADMIN" || user.role === "COMPANY_HR") {
          navigate(ROUTES.companyAdmin);
        } else {
          navigate(ROUTES.dashboard);
        }
      });

      return () => clearTimeout(timeout);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    if (error) {
      toast({
        title: "Error",
        description: error.data?.message,
        status: "error",
      });
    }
  }, [error, toast]);

  return (
    <Flex pl={20} flex={1} align="center" justifyContent="center">
      <Stack spacing={4}>
        <Stack align="center">
          <Heading fontSize="2xl">Admin Login</Heading>
        </Stack>
        <VStack
          as="form"
          spacing={10}
          boxSize={{ base: "xs", sm: "md", md: "xl" }}
          h="max-content !important"
          bg={useColorModeValue("white", "gray.700")}
          rounded="lg"
          boxShadow="lg"
          p={{ base: 5, sm: 10 }}
          onSubmit={handleSubmit(onSubmit)}
        >
          <VStack spacing={4} w="100%">
            <FormControl id="email" isInvalid={errors?.email}>
              <FormLabel>Email</FormLabel>
              <Input rounded="md" type="text" placeholder="Email" {...register("email")} />
              <FormErrorMessage>{errors.email && errors.email.message}</FormErrorMessage>
            </FormControl>
            <FormControl id="password" isInvalid={errors?.password}>
              <FormLabel>Password</FormLabel>
              <Input rounded="md" type="password" placeholder="Password" {...register("password")} />
              <FormErrorMessage>{errors.password && errors.password.message}</FormErrorMessage>
            </FormControl>
          </VStack>
          <VStack w="100%">
            <Button
              isLoading={isLoading}
              type="submit"
              bg="blue.500"
              color="white"
              _hover={{
                bg: "blue.700",
              }}
              rounded="md"
              w="100%"
            >
              Admin Sign in
            </Button>
          </VStack>
        </VStack>
      </Stack>
    </Flex>
  );
};

export default AdminLogin;
