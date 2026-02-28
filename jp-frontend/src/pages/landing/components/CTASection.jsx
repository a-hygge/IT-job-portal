import { Box, Button, Container, Heading, Text, useColorModeValue } from "@chakra-ui/react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { FaRocket } from "react-icons/fa";
import ROUTES from "src/constants/routes";

// Motion components
const MotionBox = motion(Box);

const CTASection = () => {
  return (
    <Box py={16} bg={useColorModeValue("white", "gray.800")}>
      <Container maxW="container.md" textAlign="center">
        <MotionBox
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2, duration: 0.6 }}
        >
          <Heading mb={4} fontSize={{ base: "2xl", md: "3xl" }}>
            Ready to Find Your Next Opportunity?
          </Heading>
          <Text fontSize={{ base: "md", md: "lg" }} mb={6} color="gray.600">
            Join thousands of professionals who have found their dream jobs through our platform.
          </Text>
          <Link to={ROUTES.recruitments}>
            <Button
              size="lg"
              colorScheme="teal"
              px={8}
              leftIcon={<FaRocket />}
              _hover={{
                transform: "translateY(-2px)",
                boxShadow: "md",
              }}
            >
              Find Jobs
            </Button>
          </Link>
        </MotionBox>
      </Container>
    </Box>
  );
};

export default CTASection;
