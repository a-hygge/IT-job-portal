import { Box, Flex, Heading, Icon, Text, useColorModeValue } from "@chakra-ui/react";

const FeatureCard = ({ icon, title, description }) => {
  const cardBg = useColorModeValue("white", "gray.800");
  const cardShadow = useColorModeValue("sm", "dark-lg");
  const accentColor = useColorModeValue("teal.500", "teal.300");

  return (
    <Box
      p={5}
      rounded="lg"
      bg={cardBg}
      shadow={cardShadow}
      borderWidth="1px"
      borderColor={useColorModeValue("gray.100", "gray.700")}
      _hover={{
        transform: "translateY(-3px)",
        shadow: "md",
        borderColor: "teal.200",
      }}
      transition="all 0.3s"
      height="100%"
    >
      <Flex
        w={10}
        h={10}
        align="center"
        justify="center"
        rounded="full"
        bg={`${accentColor}20`}
        color={accentColor}
        mb={3}
      >
        <Icon as={icon} boxSize={5} />
      </Flex>
      <Heading size="md" mb={2} fontWeight="bold">
        {title}
      </Heading>
      <Text color={useColorModeValue("gray.600", "gray.300")} fontSize="sm">
        {description}
      </Text>
    </Box>
  );
};

export default FeatureCard;
