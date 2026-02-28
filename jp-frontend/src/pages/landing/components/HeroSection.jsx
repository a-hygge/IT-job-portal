import { useState, useEffect } from "react";
import { Box, Button, Container, Flex, Heading, Text, HStack, Icon, Badge } from "@chakra-ui/react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { FaRocket, FaSearch, FaBuilding } from "react-icons/fa";
import { MdOutlineRecommend } from "react-icons/md";
import ROUTES from "src/constants/routes";

// Motion components
const MotionBox = motion(Box);
const MotionHeading = motion(Heading);
const MotionText = motion(Text);
const MotionImage = motion(Box);
const MotionBadge = motion(Badge);

const HeroSection = () => {
  const [, setScrollY] = useState(0);

  // Track scroll position for parallax effects
  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <Container maxW="container.xl" py={{ base: 10, md: 16 }}>
      <Flex direction={{ base: "column", lg: "row" }} align="center" gap={{ base: 8, lg: 12 }} justify="space-between">
        {/* Left Side - Content */}
        <Flex flex="1" direction="column" justify="center">
          <MotionBox
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
          >
            <MotionHeading
              as="h1"
              fontSize={{ base: "5xl", md: "6xl", lg: "7xl" }}
              fontWeight="bold"
              lineHeight="1.1"
              mb={6}
            >
              Find Your Dream{" "}
              <Text as="span" color="teal.500">
                Tech Career
              </Text>
            </MotionHeading>

            <MotionText fontSize={{ base: "md", md: "lg" }} color="gray.600" maxW="550px" mb={8}>
              Connect with top tech companies and find opportunities that match your skills and aspirations. Our
              AI-powered platform helps you discover the perfect job match.
            </MotionText>

            <HStack spacing={4} mb={8}>
              <Link to={ROUTES.recruitments}>
                <Button
                  leftIcon={<FaRocket />}
                  colorScheme="teal"
                  size="lg"
                  px={6}
                  _hover={{ transform: "translateY(-2px)", boxShadow: "md" }}
                >
                  Start Now
                </Button>
              </Link>

              <Link to={ROUTES.companies}>
                <Button
                  variant="outline"
                  colorScheme="teal"
                  size="lg"
                  px={6}
                  leftIcon={<FaBuilding />}
                  _hover={{ transform: "translateY(-2px)", boxShadow: "sm" }}
                >
                  Browse Companies
                </Button>
              </Link>
            </HStack>
          </MotionBox>
        </Flex>

        {/* Right Side - Image */}
        <Box
          flex="1"
          position="relative"
          overflow="hidden"
          borderRadius="xl"
          boxShadow="xl"
          height={{ base: "550px", md: "650px" }}
          width="100%"
        >
          <MotionImage
            as="img"
            src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80"
            alt="Professional woman with laptop"
            style={{
              objectFit: "cover",
              height: "100%",
              width: "100%",
            }}
            initial={{ opacity: 0, scale: 1.1 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, delay: 0.2 }}
          />

          {/* Floating UI Elements */}
          <MotionBadge
            position="absolute"
            top="20%"
            left="5%"
            colorScheme="teal"
            size="md"
            rounded="full"
            px={3}
            py={1.5}
            display="flex"
            alignItems="center"
            boxShadow="md"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.6 }}
          >
            <Icon as={FaSearch} mr={2} />
            Smart Search
          </MotionBadge>

          <MotionBadge
            position="absolute"
            bottom="20%"
            right="5%"
            bg="white"
            color="gray.800"
            size="md"
            rounded="full"
            px={3}
            py={1.5}
            display="flex"
            alignItems="center"
            boxShadow="md"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7, duration: 0.6 }}
          >
            <Icon as={MdOutlineRecommend} mr={2} color="teal.500" />
            AI Recommendations
          </MotionBadge>
        </Box>
      </Flex>
    </Container>
  );
};

export default HeroSection;
