import { Button, Flex, Grid, GridItem, Stack, VStack, useToast } from "@chakra-ui/react";
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import FileUploadInput from "src/components/form/FileUploadInput";
import FormInput from "src/components/form/FormInput";
import {
  companyValidationSchema,
  companyAccountValidationSchema,
} from "src/pages/admin/companies/constants/companyForm";
import { useUploadFileMutation } from "src/redux/api/fileApi";

const CompanyForm = ({ company, onSubmit, isSubmitting }) => {
  const [uploadFile] = useUploadFileMutation();
  const toast = useToast();

  const {
    handleSubmit,
    register,
    control,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(
      company ? companyValidationSchema : companyValidationSchema.concat(companyAccountValidationSchema),
    ),
    defaultValues: company,
  });

  // Function to handle logo removal
  const handleLogoRemove = () => {
    // Set the logo field to null to remove it from the database
    setValue("logo", null);
  };

  const handleFormSubmit = async (values) => {
    try {
      // Check if there's a logo file to upload
      if (values.logoFile && values.logoFile.length > 0) {
        const formData = new FormData();
        formData.append("file", values.logoFile[0]);

        // Upload the logo file
        const response = await uploadFile(formData).unwrap();

        // Get the file URL directly from the response
        const { url } = response.data;

        // Set the logo URL in the form values
        values.logo = url;
      }

      // Remove the file object before submitting
      delete values.logoFile;

      // Ensure logo is explicitly set to null if it was removed
      // This is important because undefined values are ignored by Prisma
      if (values.logo === undefined) {
        values.logo = null;
      }

      // Call the parent onSubmit function with the updated values
      await onSubmit(values);
    } catch (err) {
      toast({
        title: "Error",
        description: err.data?.message || "Failed to upload logo",
        status: "error",
        duration: 3000,
        isClosable: true,
      });
    }
  };

  return (
    <Flex w="100%" flex={1} align="center" justifyContent="center" mt={4}>
      <Stack as="form" spacing={4} w="100%" onSubmit={handleSubmit(handleFormSubmit)}>
        <Grid gap={4} w="100%" templateColumns="repeat(12, 1fr)">
          <GridItem colSpan={4}>
            <FormInput name="code" label="Code" placeholder="Code" errors={errors} register={register} />
          </GridItem>

          <GridItem colSpan={8}>
            <FormInput name="name" label="Name" placeholder="Name" errors={errors} register={register} />
          </GridItem>

          <GridItem colSpan={12}>
            <FormInput
              name="description"
              label="Description"
              placeholder="Description"
              errors={errors}
              register={register}
              isMultiline
              rows={15}
            />
          </GridItem>

          <GridItem colSpan={12}>
            <FormInput name="address" label="Address" placeholder="Address" errors={errors} register={register} />
          </GridItem>

          <GridItem colSpan={12}>
            <FileUploadInput
              name="logoFile"
              label="Company Logo"
              accept="image/*"
              control={control}
              placeholder="Upload company logo (PNG, JPG)"
              previewUrl={company?.logo}
              onRemove={handleLogoRemove}
            />
          </GridItem>

          {!company?.id && (
            <>
              <GridItem colSpan={6}>
                <FormInput
                  name="companyAccountFirstName"
                  label="Admin First Name"
                  placeholder="First Name..."
                  errors={errors}
                  register={register}
                />
              </GridItem>

              <GridItem colSpan={6}>
                <FormInput
                  name="companyAccountLastName"
                  label="Admin Last Name"
                  placeholder="Last Name..."
                  errors={errors}
                  register={register}
                />
              </GridItem>

              <GridItem colSpan={6}>
                <FormInput
                  name="companyAccountEmail"
                  label="Admin Account Email"
                  placeholder="Admin Account Email..."
                  errors={errors}
                  register={register}
                />
              </GridItem>

              <GridItem colSpan={6}>
                <FormInput
                  type="password"
                  name="companyAccountPassword"
                  label="Admin Account Password"
                  placeholder="Password..."
                  errors={errors}
                  register={register}
                />
              </GridItem>
            </>
          )}
        </Grid>

        <VStack w="100%" alignItems="end">
          <Button
            isLoading={isSubmitting}
            type="submit"
            bg="primary"
            color="white"
            _hover={{
              bg: "green.600",
            }}
            rounded="md"
          >
            Save
          </Button>
        </VStack>
      </Stack>
    </Flex>
  );
};

export default CompanyForm;
