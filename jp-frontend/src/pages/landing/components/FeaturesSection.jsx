import { Box, Container, Heading, SimpleGrid, useColorModeValue } from "@chakra-ui/react";
import { motion } from "framer-motion";
import { FaSearch } from "react-icons/fa";
import { BsLightningCharge } from "react-icons/bs";
import { MdOutlineRecommend } from "react-icons/md";
import FeatureCard from "./FeatureCard";

// Motion components
const MotionBox = motion(Box);

const features = [
  {
    icon: FaSearch,
    title: "Smart Job Matching",
    description: "Our AI-powered system matches your skills and preferences with the perfect job opportunities.",
  },
  {
    icon: BsLightningCharge,
    title: "Quick Application",
    description: "Apply to multiple positions with just a few clicks. No more lengthy application processes.",
  },
  {
    icon: MdOutlineRecommend,
    title: "Personalized Recommendations",
    description: "Get job recommendations tailored to your experience, skills, and career goals.",
  },
];

const FeaturesSection = () => {
  return (
    <Box py={16} bg={useColorModeValue("white", "gray.800")}>
      <Container maxW="container.xl">
        <Heading textAlign="center" fontSize={{ base: "2xl", md: "3xl" }} mb={12}>
          Why Choose Our Platform
        </Heading>

        <SimpleGrid columns={{ base: 1, md: 3 }} spacing={8}>
          {features.map((feature, index) => (
            <MotionBox
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 + index * 0.1, duration: 0.6 }}
            >
              <FeatureCard {...feature} />
            </MotionBox>
          ))}
        </SimpleGrid>
      </Container>
    </Box>
  );
};

export default FeaturesSection;
