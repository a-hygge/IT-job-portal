import { useState } from "react";
import { Box, Container, Heading, Text, Flex, Avatar, Icon, useColorModeValue, Button, HStack } from "@chakra-ui/react";
import { motion } from "framer-motion";
import { FaQuoteLeft, FaChevronLeft, FaChevronRight, FaStar } from "react-icons/fa";

// Motion components
const MotionBox = motion(Box);

// Sample testimonial data
const testimonials = [
  {
    name: "Sarah Johnson",
    position: "Software Engineer at TechCorp",
    image:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?ixlib=rb-1.2.1&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=250&q=80",
    text: "This platform helped me find my dream job in just two weeks! The AI matching technology is incredibly accurate and saved me countless hours of searching.",
    rating: 5,
  },
  {
    name: "Michael Chen",
    position: "Product Manager at InnovateTech",
    image:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-1.2.1&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=250&q=80",
    text: "As someone who was looking to transition into a new industry, this job portal was a game-changer. The personalized recommendations were spot on!",
    rating: 5,
  },
  {
    name: "Emily Rodriguez",
    position: "UX Designer at CreativeStudio",
    image:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?ixlib=rb-1.2.1&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=250&q=80",
    text: "The quality of job listings on this platform is exceptional. I was able to connect with top companies in my field and land interviews quickly.",
    rating: 4,
  },
  {
    name: "David Kim",
    position: "Data Scientist at AnalyticsPro",
    image:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?ixlib=rb-1.2.1&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=250&q=80",
    text: "The job matching algorithm is impressive. It connected me with opportunities that perfectly matched my skills and experience level. Highly recommend!",
    rating: 5,
  },
  {
    name: "Priya Patel",
    position: "Frontend Developer at WebSolutions",
    image:
      "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?ixlib=rb-1.2.1&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=250&q=80",
    text: "After struggling with other job platforms, this one made the process so much easier. I received multiple interview requests within days of creating my profile.",
    rating: 5,
  },
  {
    name: "James Wilson",
    position: "DevOps Engineer at CloudTech",
    image:
      "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-1.2.1&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=250&q=80",
    text: "The platform's focus on tech jobs made it much more relevant than general job sites. The company profiles and culture insights were particularly helpful.",
    rating: 4,
  },
  {
    name: "Sophia Martinez",
    position: "Mobile Developer at AppInnovate",
    image:
      "https://images.unsplash.com/photo-1544005313-94ddf0286df2?ixlib=rb-1.2.1&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=250&q=80",
    text: "I was able to negotiate a better salary thanks to the salary insights feature. The platform gave me confidence during the interview process.",
    rating: 5,
  },
  {
    name: "Alex Thompson",
    position: "Cybersecurity Analyst at SecureNet",
    image:
      "https://images.unsplash.com/photo-1552058544-f2b08422138a?ixlib=rb-1.2.1&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=250&q=80",
    text: "The specialized focus on tech roles helped me find positions that were truly aligned with my skills. I'm now at a company that values my expertise.",
    rating: 4,
  },
];

const TestimonialCard = ({ testimonial, delay = 0 }) => {
  const cardBg = useColorModeValue("white", "gray.700");
  const accentColor = useColorModeValue("teal.500", "teal.300");

  return (
    <MotionBox
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: 0.1 + delay, duration: 0.5 }}
      h="100%"
    >
      <Flex
        direction="column"
        p={6}
        bg={cardBg}
        rounded="lg"
        shadow="md"
        borderWidth="1px"
        borderColor={useColorModeValue("gray.200", "gray.600")}
        h="100%"
        _hover={{
          transform: "translateY(-5px)",
          shadow: "lg",
          borderColor: "teal.200",
        }}
        transition="all 0.3s"
      >
        <Box mb={4} position="relative">
          <Icon
            as={FaQuoteLeft}
            color={accentColor}
            opacity={0.3}
            boxSize={8}
            position="absolute"
            top="-10px"
            left="-5px"
          />
          <Text fontSize="md" fontStyle="italic" position="relative" zIndex={1}>
            &rdquo;{testimonial.text}&rdquo;
          </Text>
        </Box>

        <HStack spacing={1} mb={3}>
          {[...Array(5)].map((_, i) => (
            <Icon key={i} as={FaStar} boxSize={3} color={i < testimonial.rating ? "yellow.400" : "gray.300"} />
          ))}
        </HStack>

        <Flex mt="auto" align="center">
          <Avatar src={testimonial.image} size="md" mr={3} border="2px solid" borderColor={accentColor} />
          <Box>
            <Text fontWeight="bold" fontSize="sm">
              {testimonial.name}
            </Text>
            <Text fontSize="xs" color="gray.500">
              {testimonial.position}
            </Text>
          </Box>
        </Flex>
      </Flex>
    </MotionBox>
  );
};

const TestimonialsSection = () => {
  const [startIndex, setStartIndex] = useState(0);
  const bgColor = useColorModeValue("gray.50", "gray.800");
  const accentColor = useColorModeValue("teal.500", "teal.300");

  // Number of visible cards and total slides
  const visibleCards = { base: 1, md: 2, lg: 3 };
  const cardsToShow = 3; // Always show 3 cards on large screens
  const totalSlides = testimonials.length;

  // Calculate the maximum start index to ensure we always show a full set of cards
  const maxVisibleIndex = totalSlides - cardsToShow;

  const handlePrev = () => {
    setStartIndex((prevIndex) => {
      // Move by 1 item at a time
      const newIndex = prevIndex - 1;
      return newIndex < 0 ? maxVisibleIndex : newIndex;
    });
  };

  const handleNext = () => {
    setStartIndex((prevIndex) => {
      // Move by 1 item at a time
      const newIndex = prevIndex + 1;
      // If we've reached beyond the max index, loop back to the beginning
      return newIndex > maxVisibleIndex ? 0 : newIndex;
    });
  };

  return (
    <Box py={16} bg={bgColor}>
      <Container maxW="container.xl">
        <Heading textAlign="center" fontSize={{ base: "2xl", md: "3xl" }} mb={4}>
          What Our Users Say
        </Heading>

        <Text textAlign="center" color="gray.500" maxW="700px" mx="auto" mb={12}>
          Discover how our platform has helped professionals find their dream jobs and advance their careers
        </Text>

        <Box position="relative" px={{ base: 4, md: 10 }} pb={10}>
          {/* Carousel Navigation */}
          <Flex
            justify="space-between"
            position="absolute"
            w="full"
            top="50%"
            transform="translateY(-50%)"
            zIndex={2}
            px={2}
            left={0}
          >
            <Button
              onClick={handlePrev}
              rounded="full"
              w={10}
              h={10}
              p={0}
              display="flex"
              alignItems="center"
              justifyContent="center"
              bg={accentColor}
              color="white"
              _hover={{ bg: "teal.600" }}
              boxShadow="md"
            >
              <Icon as={FaChevronLeft} boxSize={4} />
            </Button>

            <Button
              onClick={handleNext}
              rounded="full"
              w={10}
              h={10}
              p={0}
              display="flex"
              alignItems="center"
              justifyContent="center"
              bg={accentColor}
              color="white"
              _hover={{ bg: "teal.600" }}
              boxShadow="md"
            >
              <Icon as={FaChevronRight} boxSize={4} />
            </Button>
          </Flex>

          {/* Testimonial Cards */}
          <Box overflow="hidden" mx={{ base: 0, md: 6 }}>
            <Flex
              wrap="nowrap"
              gap={{ base: 4, md: 6 }}
              py={4}
              transition="all 0.6s ease"
              transform={`translateX(-${startIndex * (100 / visibleCards.lg)}%)`}
            >
              {testimonials.map((testimonial, index) => (
                <Box
                  key={index}
                  width={{ base: "100%", md: "calc(50% - 12px)", lg: "calc(33.333% - 16px)" }}
                  flexShrink={0}
                  px={2}
                >
                  <TestimonialCard testimonial={testimonial} delay={(index * 0.1) % 0.3} />
                </Box>
              ))}
            </Flex>
          </Box>

          {/* Indicator Dots - Show exactly 3 dots */}
          <Flex justify="center" mt={6}>
            {/* Show exactly 3 dots for the carousel */}
            {[0, 1, 2].map((dotIndex) => {
              // Calculate which section of testimonials this dot represents
              const sectionSize = Math.ceil((maxVisibleIndex + 1) / 3);
              const startPosition = Math.min(dotIndex * sectionSize, maxVisibleIndex);

              // Determine if this dot is active based on which section the current startIndex falls into
              const isActive =
                startIndex >= (dotIndex === 0 ? 0 : dotIndex * sectionSize) &&
                startIndex < (dotIndex === 2 ? maxVisibleIndex + 1 : (dotIndex + 1) * sectionSize);

              return (
                <Box
                  key={dotIndex}
                  w={2}
                  h={2}
                  mx={1}
                  rounded="full"
                  bg={isActive ? accentColor : "gray.300"}
                  cursor="pointer"
                  onClick={() => setStartIndex(startPosition)}
                  transition="all 0.2s"
                  _hover={{ transform: "scale(1.2)" }}
                />
              );
            })}
          </Flex>
        </Box>
      </Container>
    </Box>
  );
};

export default TestimonialsSection;
