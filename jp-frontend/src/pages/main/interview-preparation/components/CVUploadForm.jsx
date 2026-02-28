import { Button, Flex, Grid, GridItem, Icon, Stack, Text, useDisclosure, useToast } from "@chakra-ui/react";
import styled from "@emotion/styled";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { IoIosArrowBack, IoIosArrowForward } from "react-icons/io";
import { TbSend } from "react-icons/tb";
import { Document, Page, pdfjs } from "react-pdf";
import ConfirmModal from "src/components/ConfirmModal";
import FormInput from "src/components/form/FormInput";

// Set up the worker for PDF.js
pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.js`;

const PDFDocumentWrapper = styled.div`
  border: 1px solid #e2e8f0;
  padding: 2px;
  border-radius: 5px;
  margin-bottom: 6px;
  width: 100%;
  canvas {
    width: 100% !important;
    height: auto !important;
  }
`;

const CVUploadForm = ({ onSubmit, isSubmitting }) => {
  const {
    handleSubmit,
    register,
    formState: { errors },
    watch,
  } = useForm({
    defaultValues: {},
  });
  const toast = useToast();

  const { isOpen, onOpen, onClose } = useDisclosure();

  const [totalPages, setTotalPages] = useState(0);
  const [pageNumber, setPageNumber] = useState(0);

  const handleButtonClick = () => {
    const uploadCv = watch("uploadCv");

    if (!uploadCv || uploadCv.length === 0) {
      toast({
        title: "Error",
        description: "Please select a CV file to upload",
        status: "error",
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    onOpen();
  };

  return (
    <Flex w="100%" flex={1} align="center" justifyContent="center" mt={4}>
      <ConfirmModal
        isLoading={isSubmitting}
        isOpen={isOpen}
        onClose={onClose}
        title="Upload CV"
        description="Are you sure you want to upload this CV? The chatbot will analyze it and suggest relevant jobs based on your skills and experience."
        onConfirm={handleSubmit(onSubmit)}
        confirmBtnColorScheme="blue"
      />

      <Stack as="form" spacing={4} w="100%">
        <Grid gap={4} w="100%" templateColumns="repeat(12, 1fr)">
          <GridItem colSpan={12}>
            <FormInput 
              name="uploadCv" 
              label="CV (Only PDF files)" 
              type="file" 
              accept=".pdf"
              errors={errors} 
              register={register} 
              registerOptions={{
                required: "Please select a CV file",
                validate: {
                  isPDF: (files) => {
                    if (!files || files.length === 0) return true;
                    const file = files[0];
                    return file.type === "application/pdf" || "Only PDF files are allowed";
                  },
                  fileSize: (files) => {
                    if (!files || files.length === 0) return true;
                    const file = files[0];
                    return file.size <= 5 * 1024 * 1024 || "File size must be less than 5MB";
                  },
                },
              }}
            />
          </GridItem>

          {watch("uploadCv") && watch("uploadCv").length > 0 && (
            <GridItem colSpan={12}>
              <>
                <Text fontSize="lg" fontWeight="bold" my={2}>
                  CV Preview
                </Text>
                <PDFDocumentWrapper>
                  <Document
                    file={watch("uploadCv")?.[0] ? URL.createObjectURL(watch("uploadCv")[0]) : ""}
                    onLoadSuccess={({ numPages }) => {
                      setTotalPages(numPages);
                      setPageNumber(0);
                    }}
                    error={<Text color="red.500">Failed to load PDF. Please check the file format.</Text>}
                  >
                    <Page pageNumber={pageNumber + 1} />
                  </Document>
                </PDFDocumentWrapper>
                {totalPages > 1 && (
                  <Flex justify="center" gap={2} mt={2}>
                    <Button 
                      colorScheme="blue" 
                      variant="outline" 
                      size="sm"
                      onClick={() => setPageNumber((prev) => (prev > 0 ? prev - 1 : prev))}
                      isDisabled={pageNumber === 0}
                    >
                      <Icon as={IoIosArrowBack} />
                    </Button>
                    <Text textAlign="center" mt={2}>
                      Page {pageNumber + 1} of {totalPages}
                    </Text>
                    <Button
                      colorScheme="blue"
                      variant="outline"
                      size="sm"
                      onClick={() => setPageNumber((prev) => (prev < totalPages - 1 ? prev + 1 : prev))}
                      isDisabled={pageNumber === totalPages - 1}
                    >
                      <Icon as={IoIosArrowForward} />
                    </Button>
                  </Flex>
                )}
              </>
            </GridItem>
          )}
        </Grid>
        <Button
          leftIcon={<Icon fontSize={20} as={TbSend} />}
          variant="solid"
          size="md"
          colorScheme="blue"
          w="100%"
          my={2}
          onClick={handleButtonClick}
          isLoading={isSubmitting}
        >
          Upload CV
        </Button>
      </Stack>
    </Flex>
  );
};

export default CVUploadForm;
