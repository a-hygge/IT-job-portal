import {
  Box,
  Button,
  Card,
  CardBody,
  CardFooter,
  Heading,
  HStack,
  Icon,
  Image,
  Stack,
  Tag,
  Text,
  Badge,
} from "@chakra-ui/react";
import { FaLocationDot } from "react-icons/fa6";
import { Link } from "react-router-dom";
import jobType from "src/constants/jobType";
import ROUTES from "src/constants/routes";
import defaultThumbnail from "src/constants/defaultThumbnail";
import { useMemo } from "react";

const RecruitmentListItem = ({ recruitment, company = null }) => {
  // Check if the deadline has passed
  const isDeadlinePassed = useMemo(() => {
    const deadlineDate = new Date(recruitment.deadline);
    const currentDate = new Date();
    return deadlineDate < currentDate;
  }, [recruitment.deadline]);

  return (
    <Card
      direction={{ base: "column", sm: "row" }}
      overflow="hidden"
      variant="outline"
      my={4}
      _hover={{
        bgColor: "gray.50",
      }}
    >
      <Image
        objectFit="contain"
        w={{ base: "100%", sm: "200px" }}
        src={recruitment.company?.logo || company?.logo || defaultThumbnail}
        alt="Company Logo"
      />

      <Stack w="100%">
        <CardBody>
          <HStack justifyContent="space-between" alignItems="flex-start">
            <Link to={ROUTES.recruitmentDetail.replace(":recruitmentId", recruitment.id)}>
              <Heading size="md">{recruitment.title}</Heading>
            </Link>
            {isDeadlinePassed && (
              <Badge colorScheme="red" fontSize="0.8em" p={1}>
                Deadline Passed
              </Badge>
            )}
          </HStack>

          <Text>{company?.name || recruitment.company.name}</Text>
          <Tag colorScheme="green" mt={2}>
            {jobType[recruitment.jobType]}
          </Tag>
        </CardBody>

        <CardFooter justifyContent="space-between" alignItems="center">
          <Box>
            <HStack>
              <Icon as={FaLocationDot} color="primary" fontSize={18} />
              <Text>{company?.address || recruitment.company.address}</Text>
            </HStack>
          </Box>
          {!isDeadlinePassed ? (
            <Button
              as={Link}
              variant="solid"
              size="sm"
              colorScheme="green"
              to={ROUTES.recruitmentDetail.replace(":recruitmentId", recruitment.id)}
            >
              Apply Now
            </Button>
          ) : (
            <Button
              as={Link}
              variant="outline"
              size="sm"
              colorScheme="gray"
              to={ROUTES.recruitmentDetail.replace(":recruitmentId", recruitment.id)}
            >
              View Details
            </Button>
          )}
        </CardFooter>
      </Stack>
    </Card>
  );
};

export default RecruitmentListItem;
