import { Box, Flex, Avatar, Text, Spinner } from "@chakra-ui/react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import "./markdown-styles.css";

const ChatMessage = ({ message, isUser }) => {
  const isThinking = !isUser && message.isThinking;

  return (
    <Flex justify={isUser ? "flex-end" : "flex-start"} mb={4}>
      {!isUser && <Avatar size="sm" mr={2} name="AI Assistant" bg="blue.500" />}
      <Box
        maxW="65%"
        p={3}
        borderRadius="lg"
        bg={isUser ? "blue.500" : isThinking ? "blue.50" : "gray.100"}
        color={isUser ? "white" : "black"}
        className="markdown-content"
      >
        {isUser ? (
          <Text as="span">{message.content}</Text>
        ) : isThinking ? (
          <Flex align="center">
            <Spinner size="sm" color="blue.500" mr={2} />
            <Text as="span">{message.content}</Text>
          </Flex>
        ) : (
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{message.content}</ReactMarkdown>
        )}
      </Box>
      {isUser && <Avatar size="sm" ml={2} name="User" bg="green.500" />}
    </Flex>
  );
};

export default ChatMessage;
