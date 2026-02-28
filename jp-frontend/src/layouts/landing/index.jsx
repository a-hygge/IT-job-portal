import { Box } from "@chakra-ui/react";
import { Outlet } from "react-router-dom";

const LandingLayout = () => {
  return (
    <Box as="section" minH="100vh">
      <Outlet />
    </Box>
  );
};

export default LandingLayout;
