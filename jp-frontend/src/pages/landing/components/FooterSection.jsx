import { Box, Container, HStack, Stack, Text, useColorModeValue } from "@chakra-ui/react";
import { Link } from "react-router-dom";
import ROUTES from "src/constants/routes";

const FooterSection = () => {
  const accentColor = useColorModeValue("teal.500", "teal.300");

  return (
    <Box bg={useColorModeValue("gray.100", "gray.900")} py={8}>
      <Container maxW="container.xl">
        <Stack direction={{ base: "column", md: "row" }} justify="space-between" align="center">
          <Text>© 2025 IT Job Portal. All rights reserved.</Text>
          <HStack spacing={4}>
            <Link to={ROUTES.login}>
              <Text _hover={{ color: accentColor }}>Sign In</Text>
            </Link>
            <Link to={ROUTES.register}>
              <Text _hover={{ color: accentColor }}>Register</Text>
            </Link>
            <Link to={ROUTES.recruitments}>
              <Text _hover={{ color: accentColor }}>Find Jobs</Text>
            </Link>
            <Link to={ROUTES.companies}>
              <Text _hover={{ color: accentColor }}>Browse Companies</Text>
            </Link>
          </HStack>
        </Stack>
      </Container>
    </Box>
  );
};

export default FooterSection;
