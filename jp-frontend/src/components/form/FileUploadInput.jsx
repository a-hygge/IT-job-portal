import {
  Box,
  Button,
  Flex,
  FormControl,
  FormErrorMessage,
  FormLabel,
  Icon,
  Image,
  Input,
  Text,
  useColorModeValue,
  VStack,
} from "@chakra-ui/react";
import { useEffect, useRef, useState } from "react";
import { useController } from "react-hook-form";
import { FiFile, FiUpload, FiX } from "react-icons/fi";

const FileUploadInput = ({
  name,
  label,
  accept,
  multiple,
  control,
  isRequired,
  placeholder = "Upload file...",
  previewUrl,
  onRemove,
  ...rest
}) => {
  const inputRef = useRef(null);
  const [preview, setPreview] = useState(previewUrl);

  // Update preview when previewUrl changes
  useEffect(() => {
    setPreview(previewUrl);
  }, [previewUrl]);

  const {
    field: { ref, onChange, value, ...inputProps },
    fieldState: { invalid, error },
  } = useController({
    name,
    control,
    rules: { required: isRequired },
    defaultValue: "",
  });

  const borderColor = useColorModeValue("gray.200", "gray.600");
  const bgColor = useColorModeValue("white", "gray.700");
  const textColor = useColorModeValue("gray.400", "gray.500");

  const handleClick = () => inputRef.current?.click();

  const handleChange = (e) => {
    const files = e.target.files;
    onChange(files);

    // Create preview for image files
    if (files && files[0] && files[0].type.startsWith("image/")) {
      const fileUrl = URL.createObjectURL(files[0]);
      setPreview(fileUrl);
    }
  };

  const clearFile = () => {
    onChange("");
    setPreview(null);
    if (inputRef.current) {
      inputRef.current.value = "";
    }
    // Call the onRemove callback if provided
    if (onRemove) {
      onRemove();
    }
  };

  const isImage = preview && typeof preview === "string" && preview.match(/\.(jpeg|jpg|gif|png)$/) !== null;

  return (
    <FormControl isInvalid={invalid} isRequired={isRequired}>
      <FormLabel htmlFor={name}>{label}</FormLabel>

      <Input
        type="file"
        id={name}
        ref={(e) => {
          ref(e);
          inputRef.current = e;
        }}
        onChange={handleChange}
        accept={accept}
        multiple={multiple}
        style={{ display: "none" }}
        {...inputProps}
      />

      <Flex
        onClick={handleClick}
        border="1px dashed"
        borderColor={invalid ? "red.500" : borderColor}
        borderRadius="md"
        p={4}
        cursor="pointer"
        bg={bgColor}
        align="center"
        justify="center"
        direction="column"
        transition="all 0.2s"
        _hover={{ bg: useColorModeValue("gray.50", "gray.600") }}
        {...rest}
      >
        {preview ? (
          <VStack spacing={3} width="100%">
            {isImage ? (
              <Image src={preview} alt="Preview" maxH="200px" objectFit="contain" borderRadius="md" />
            ) : (
              <Flex align="center">
                <Icon as={FiFile} mr={2} />
                <Text>File selected</Text>
              </Flex>
            )}
            <Button
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                clearFile();
              }}
              leftIcon={<Icon as={FiX} />}
              colorScheme="red"
              variant="outline"
            >
              Remove
            </Button>
          </VStack>
        ) : (
          <VStack spacing={1}>
            <Icon as={FiUpload} boxSize={6} color={textColor} />
            <Text color={textColor}>{placeholder}</Text>
          </VStack>
        )}
      </Flex>

      {invalid && <FormErrorMessage>{error?.message}</FormErrorMessage>}
    </FormControl>
  );
};

export default FileUploadInput;
