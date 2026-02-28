import { Badge, Button, Card, CardBody, Heading, HStack, Icon, Text, VStack } from "@chakra-ui/react";
import { useMemo } from "react";
import { BsReverseLayoutTextSidebarReverse } from "react-icons/bs";
import { FaEye } from "react-icons/fa";
import { FaLocationDot, FaMoneyCheckDollar } from "react-icons/fa6";
import { LiaUserClockSolid } from "react-icons/lia";
import { TbSend } from "react-icons/tb";
import jobType from "src/constants/jobType";
import { formatDate, formatDateTime } from "src/helpers/date";

const RecruitmentDetailTopCard = ({ recruitment, onApply, userApplication, onViewApplication }) => {
  const statusColor = useMemo(() => {
    switch (userApplication?.status) {
      case "PENDING":
        return "orange";
      case "APPROVED":
        return "green";
      case "REJECTED":
        return "red";
      default:
        return "gray";
    }
  }, [userApplication?.status]);

  // Check if the deadline has passed
  const isDeadlinePassed = useMemo(() => {
    const deadlineDate = new Date(recruitment.deadline);
    const currentDate = new Date();
    return deadlineDate < currentDate;
  }, [recruitment.deadline]);

  return (
    <Card overflow="hidden" variant="outline" my={4}>
      <CardBody>
        <HStack justifyContent="space-between">
          <Heading size="md">{recruitment.title}</Heading>

          <HStack spacing={2}>
            {isDeadlinePassed && (
              <Badge fontSize={14} p={1} px={2} colorScheme="red" rounded="md">
                Deadline Passed
              </Badge>
            )}
            <Badge fontSize={14} p={1} px={2} colorScheme="gray" rounded="md">
              Deadline: {formatDate(new Date(recruitment.deadline))}
            </Badge>
          </HStack>
        </HStack>

        <Text fontSize="lg" mt={2}>
          {recruitment.company.name}
        </Text>

        <HStack my={4} mt={6} justifyContent="space-between">
          <RecruitmentShortInfo
            icon={FaMoneyCheckDollar}
            title="Salary"
            content={`${recruitment.minSalary} - ${recruitment.maxSalary} USD`}
            iconSize={42}
          />
          <RecruitmentShortInfo
            icon={BsReverseLayoutTextSidebarReverse}
            title="Job Type"
            content={jobType[recruitment.jobType]}
            iconSize={34}
          />
          <RecruitmentShortInfo
            icon={LiaUserClockSolid}
            title="Experience"
            content={`${recruitment.experience} years`}
            iconSize={40}
          />
          <RecruitmentShortInfo
            icon={FaLocationDot}
            title="Address"
            content={recruitment.company.address}
            iconSize={30}
          />
        </HStack>

        {!userApplication && !isDeadlinePassed && (
          <Button
            leftIcon={<Icon fontSize={20} as={TbSend} />}
            variant="solid"
            size="sm"
            colorScheme="green"
            w="100%"
            my={4}
            onClick={onApply}
          >
            Apply Now
          </Button>
        )}

        {!userApplication && isDeadlinePassed && (
          <Text fontSize="lg" color="red.500" fontWeight="medium" textAlign="center" my={4}>
            This job posting has expired and is no longer accepting applications.
          </Text>
        )}

        {userApplication && (
          <>
            <Text fontSize="lg">
              You have applied for this job at: {formatDateTime(new Date(userApplication.createdAt))}
            </Text>
            <Text fontSize="lg">
              Status:{" "}
              <Text display="inline" fontWeight="bold" color={statusColor}>
                {userApplication.status}
              </Text>
            </Text>

            <Button
              leftIcon={<Icon fontSize={20} as={FaEye} />}
              variant="solid"
              size="sm"
              colorScheme="green"
              w="100%"
              my={4}
              onClick={onViewApplication}
            >
              Applied. Click to view
            </Button>
          </>
        )}
      </CardBody>
    </Card>
  );
};

const RecruitmentShortInfo = ({ icon, title, content, iconSize = 36 }) => {
  return (
    <HStack gap={4}>
      <Icon as={icon} color="primary" fontSize={iconSize} />
      <VStack alignItems="start" justifyContent="flex-start" gap={0}>
        <Text>{title}</Text>
        <Text fontSize="md" fontWeight="bold">
          {content}
        </Text>
      </VStack>
    </HStack>
  );
};

export default RecruitmentDetailTopCard;
