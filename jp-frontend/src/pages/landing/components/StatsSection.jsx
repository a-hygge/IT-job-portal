import { Box, Container, SimpleGrid, Text, VStack, useColorModeValue } from "@chakra-ui/react";
import { motion } from "framer-motion";

// Motion components
const MotionBox = motion(Box);

const stats = [
  {
    value: "500+",
    label: "Companies",
  },
  {
    value: "10,000+",
    label: "Job Listings",
  },
  {
    value: "25,000+",
    label: "Successful Placements",
  },
];

const StatsSection = () => {
  const accentColor = useColorModeValue("teal.500", "teal.300");

  return (
    <Box py={12} bg={useColorModeValue("gray.50", "gray.900")}>
      <Container maxW="container.xl">
        <SimpleGrid columns={{ base: 1, md: 3 }} spacing={8}>
          {stats.map((stat, index) => (
            <MotionBox
              key={index}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 + index * 0.1, duration: 0.6 }}
            >
              <VStack spacing={1} align="center">
                <Text fontSize="4xl" fontWeight="bold" color={accentColor}>
                  {stat.value}
                </Text>
                <Text fontSize="lg" fontWeight="medium">
                  {stat.label}
                </Text>
              </VStack>
            </MotionBox>
          ))}
        </SimpleGrid>
      </Container>
    </Box>
  );
};

export default StatsSection;
