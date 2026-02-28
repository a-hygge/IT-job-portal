import { useState, useEffect, useRef } from "react";
import {
  Box,
  Button,
  Flex,
  Input,
  Text,
  VStack,
  HStack,
  IconButton,
  useToast,
  Spinner,
  Heading,
  Card,
  CardBody,
  Divider,
} from "@chakra-ui/react";
import { FaArrowUp } from "react-icons/fa";
import {
  useCreateChatSessionMutation,
  useStartInterviewPreparationMutation,
  useSendChatMessageMutation,
} from "src/redux/api/chatbotApi";
import ChatMessage from "./components/ChatMessage";
import CVUploadButton from "./components/CVUploadButton";
import Page from "src/components/Page";

const InterviewPreparation = () => {
  const [sessionId, setSessionId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState("");
  const [isStarted, setIsStarted] = useState(false);
  const messagesEndRef = useRef(null);
  const toast = useToast();

  const [createChatSession, { isLoading: isCreatingSession }] = useCreateChatSessionMutation();
  const [startInterviewPreparation, { isLoading: isStartingPreparation }] = useStartInterviewPreparationMutation();
  const [sendChatMessage, { isLoading: isSendingMessage }] = useSendChatMessageMutation();

  const isLoading = isCreatingSession || isStartingPreparation || isSendingMessage;

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleStartChat = async () => {
    try {
      setIsStarted(true);

      // Create a new chat session
      const sessionResponse = await createChatSession().unwrap();
      const newSessionId = sessionResponse.data.sessionId;
      setSessionId(newSessionId);

      // Start interview preparation
      const startResponse = await startInterviewPreparation(newSessionId).unwrap();

      // Add the initial message
      setMessages([
        {
          role: "assistant",
          content: startResponse.data.message.content,
        },
      ]);
    } catch (error) {
      console.error("Error starting chat:", error);
      toast({
        title: "Error",
        description: "Failed to start chat session",
        status: "error",
        duration: 3000,
        isClosable: true,
      });
    }
  };

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || !sessionId) return;

    // Add user message to the chat
    const userMessage = {
      role: "user",
      content: inputMessage,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputMessage("");

    try {
      // Send message to the API
      const response = await sendChatMessage({
        sessionId,
        message: inputMessage,
      }).unwrap();

      // Add assistant response to the chat
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: response.data.message.content,
        },
      ]);
    } catch (error) {
      console.error("Error sending message:", error);
      toast({
        title: "Error",
        description: "Failed to send message",
        status: "error",
        duration: 3000,
        isClosable: true,
      });
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <Page>
      <Card mb={4}>
        <CardBody>
          <Heading size="lg" mb={2}>
            Interview Preparation Assistant
          </Heading>
          <Text>
            Get personalized interview preparation advice based on your job applications and CV. Our AI assistant will
            help you prepare for your upcoming interviews by analyzing the job description and your qualifications.
          </Text>
        </CardBody>
      </Card>

      <Card>
        <CardBody>
          {!isStarted ? (
            <Flex direction="column" align="center" justify="center" py={10}>
              <Heading size="md" mb={4}>
                Ready to prepare for your interviews?
              </Heading>
              <Text mb={6} textAlign="center">
                Click the button below to start a conversation with our AI assistant. The assistant will help you
                prepare for interviews for jobs you&#39;ve applied to.
              </Text>
              <Button colorScheme="blue" size="lg" onClick={handleStartChat} isLoading={isLoading}>
                Start Interview Preparation
              </Button>
            </Flex>
          ) : (
            <Box height="70vh" display="flex" flexDirection="column">
              {/* Chat Messages */}
              <VStack flex="1" overflowY="auto" p={4} spacing={4} align="stretch">
                {messages.map((message, index) => (
                  <ChatMessage key={index} message={message} isUser={message.role === "user"} />
                ))}
                {isLoading && (
                  <Flex justify="flex-start" mb={4}>
                    <Box p={3} borderRadius="lg" bg="gray.100">
                      <Spinner size="sm" mr={2} />
                      <Text as="span">Thinking...</Text>
                    </Box>
                  </Flex>
                )}
                <div ref={messagesEndRef} />
              </VStack>

              <Divider />

              {/* Chat Input */}
              <HStack p={3}>
                <Input
                  placeholder="Type your message..."
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyPress={handleKeyPress}
                  disabled={isLoading}
                />
                <IconButton
                  colorScheme="blue"
                  aria-label="Send message"
                  icon={<FaArrowUp />}
                  onClick={handleSendMessage}
                  disabled={isLoading || !inputMessage.trim()}
                />
                <CVUploadButton
                  sessionId={sessionId}
                  onUploadSuccess={(message) => {
                    if (message.replaceThinking) {
                      // Replace the thinking message with the actual response
                      setMessages((prev) => {
                        // Find the last thinking message and replace it
                        const newMessages = [...prev];
                        for (let i = newMessages.length - 1; i >= 0; i--) {
                          if (newMessages[i].isThinking) {
                            // Replace the thinking message
                            newMessages[i] = {
                              role: message.role,
                              content: message.content,
                            };
                            break;
                          }
                        }
                        return newMessages;
                      });
                    } else {
                      // Add a new message to the chat
                      setMessages((prev) => [...prev, message]);
                    }
                  }}
                />
              </HStack>
            </Box>
          )}
        </CardBody>
      </Card>
    </Page>
  );
};

export default InterviewPreparation;
