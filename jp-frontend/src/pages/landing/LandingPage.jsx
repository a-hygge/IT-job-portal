import { Box, useColorModeValue } from "@chakra-ui/react";
import {
  HeroSection,
  FeaturesSection,
  StatsSection,
  TestimonialsSection,
  CTASection,
  FooterSection,
} from "./components";

const LandingPage = () => {
  const bgColor = useColorModeValue("gray.50", "gray.900");

  return (
    <Box bg={bgColor} minH="100vh" overflowX="hidden">
      <HeroSection />
      <FeaturesSection />
      <StatsSection />
      <TestimonialsSection />
      <CTASection />
      <FooterSection />
    </Box>
  );
};

export default LandingPage;
