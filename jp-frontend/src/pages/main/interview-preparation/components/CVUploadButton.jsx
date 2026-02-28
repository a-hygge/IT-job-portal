import { useState } from "react";
import {
  Button,
  Icon,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalHeader,
  ModalOverlay,
  useDisclosure,
  useToast,
} from "@chakra-ui/react";
import { FiUpload } from "react-icons/fi";
import { useUploadChatbotCVMutation } from "src/redux/api/chatbotApi";
import CVUploadForm from "./CVUploadForm";

const CVUploadButton = ({ sessionId, onUploadSuccess }) => {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [uploadChatbotCV, { isLoading }] = useUploadChatbotCVMutation();
  const toast = useToast();

  const handleSubmit = async (values) => {
    if (!values.uploadCv || values.uploadCv.length === 0) {
      toast({
        title: "Error",
        description: "Please select a CV file to upload",
        status: "error",
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    // Close the dialog immediately after confirmation
    onClose();

    // Add a user message about requesting job suggestions
    const userMessage = {
      role: "user",
      content: `I've uploaded my CV. Could you please suggest some job opportunities that match my skills and experience?`,
    };

    // Call the success callback with the user message first
    if (onUploadSuccess) {
      onUploadSuccess(userMessage);
    }

    // Add a "Thinking..." message from the assistant
    const thinkingMessage = {
      role: "assistant",
      content: "I'm analyzing your CV to find the best job matches for your skills and experience...",
      isThinking: true, // Custom property to identify this as a temporary message
    };

    // Show the thinking message
    if (onUploadSuccess) {
      onUploadSuccess(thinkingMessage);
    }

    const formData = new FormData();
    formData.append("cv", values.uploadCv[0]);

    try {
      const response = await uploadChatbotCV({
        sessionId,
        formData,
      }).unwrap();

      // Replace the thinking message with the actual response
      if (onUploadSuccess && response.data && response.data.message) {
        // We'll add a property to indicate this should replace the thinking message
        const responseMessage = {
          ...response.data.message,
          replaceThinking: true,
        };
        onUploadSuccess(responseMessage);
      }

      toast({
        title: "Success",
        description: "CV analyzed successfully!",
        status: "success",
        duration: 3000,
        isClosable: true,
      });
    } catch (error) {
      console.error("Error uploading CV:", error);

      // Replace the thinking message with an error message
      if (onUploadSuccess) {
        onUploadSuccess({
          role: "assistant",
          content:
            "I'm sorry, I encountered an error while processing your CV. Please try again or describe your skills and experience in a message instead.",
          replaceThinking: true,
        });
      }

      toast({
        title: "Error",
        description: error.data?.error || "Failed to process CV",
        status: "error",
        duration: 3000,
        isClosable: true,
      });
    }
  };

  return (
    <>
      <Button leftIcon={<Icon as={FiUpload} />} colorScheme="blue" variant="outline" size="sm" onClick={onOpen} ml={2}>
        Upload CV
      </Button>

      <Modal isOpen={isOpen} onClose={onClose} size={{ sm: "lg", md: "2xl", lg: "4xl" }}>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Upload Your CV</ModalHeader>
          <ModalCloseButton />
          <ModalBody pb={6}>
            <CVUploadForm onSubmit={handleSubmit} isSubmitting={isLoading} />
          </ModalBody>
        </ModalContent>
      </Modal>
    </>
  );
};

export default CVUploadButton;
