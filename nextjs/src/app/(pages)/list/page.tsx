"use client";

import { useEffect, useState } from "react";
import { getMyItems, toggleStatus, deleteProduct } from "./action";
import MainNavgation from "@/app/lib/@MainNavgation/page";
import { Loader2, Trash2, Eye, EyeOff } from "lucide-react";
import { Box, Flex, Text, Heading, Grid } from "@chakra-ui/react";
import { useSession } from "next-auth/react";

export default function Home() {
  const { status } = useSession();
  const [items, setItems] = useState<
    | {
        image: string;
        id: string;
        isShare: boolean;
        name: string;
      }[]
    | undefined
  >();
  const [loading, setLoading] = useState(true);

  const fetchItems = async () => {
    setLoading(true);
    const t = await getMyItems();
    setItems(t);
    setLoading(false);
  };

  useEffect(() => {
    if (status === "authenticated") {
      fetchItems();
    }
  }, [status]);

  const handleToggle = async (id: string, currentStatus: boolean) => {
    // Optimistic update
    setItems((prev) =>
      prev?.map((item) =>
        item.id === id ? { ...item, isShare: !currentStatus } : item
      )
    );
    
    const res = await toggleStatus(id);
    if (res?.error) {
      // Revert on error
      setItems((prev) =>
        prev?.map((item) =>
          item.id === id ? { ...item, isShare: currentStatus } : item
        )
      );
      alert(res.error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this design?")) return;
    
    // Optimistic update (remove from list immediately)
    const previousItems = items;
    setItems((prev) => prev?.filter((item) => item.id !== id));

    const res = await deleteProduct(id);
    if (res?.error) {
       // Revert on error
      setItems(previousItems);
      alert(res.error);
    }
  };

  if (status === "loading" || (status === "authenticated" && loading && !items)) {
    return (
      <MainNavgation>
        <Flex position="absolute" inset={0} alignItems="center" justify="center" bg="zinc.50" color="gray.400">
           <Flex direction="column" alignItems="center">
             <Box mb={4} opacity={0.5}><Loader2 size={48} className="animate-spin" /></Box>
             <Text fontSize="sm" fontWeight="light" letterSpacing="widest">LOADING</Text>
           </Flex>
        </Flex>
      </MainNavgation>
    );
  }

  return (
    <MainNavgation>
      <Flex minH="100vh" bg="zinc.100" p={8} pt={24} direction="column" alignItems="center">
        <Box w="full" maxW="7xl">
            <Heading as="h1" fontSize="3xl" fontWeight="light" color="gray.800" mb={8} letterSpacing="wide">My Designs</Heading>
            
            <Grid templateColumns={{ base: "repeat(1, 1fr)", sm: "repeat(2, 1fr)", lg: "repeat(3, 1fr)", xl: "repeat(4, 1fr)" }} gap={6}>
            {items?.map((item) => (
                <Flex 
                key={item.id} 
                direction="column" overflow="hidden" borderRadius="xl" bg="white" boxShadow="sm" transition="all 0.3s" _hover={{ boxShadow: "md" }} role="group"
                >
                <Box aspectRatio={1} w="full" position="relative" overflow="hidden" cursor="pointer" bg="gray.50" onClick={() => {
                  if (!item.name) {
                    window.location.href = `/listing/${item.id}`;
                  }
                }}>
                    <img
                      src={item.image}
                      alt={item.name || "Untitled Design"}
                      style={{ width: "100%", height: "100%", objectFit: "cover", transition: "transform 0.5s" }}
                      className="group-hover:scale-105"
                    />
                    <Flex position="absolute" top={2} right={2} gap={2}>
                        <Box px={2} py={1} borderRadius="full" fontSize="xs" fontWeight="medium" css={{ backdropFilter: "blur(12px)" }} bg={item.isShare ? 'green.100' : 'gray.100'} color={item.isShare ? 'green.600' : 'gray.600'}>
                            {item.isShare ? "Public" : "Private"}
                        </Box>
                    </Flex>
                </Box>
                
                <Flex p={4} borderTopWidth={1} borderColor="gray.100" alignItems="center" justify="space-between" bg="white">
                    <Box flex={1} minW={0} mr={2}>
                        <Heading as="h3" fontSize="sm" fontWeight="medium" lineClamp={1} color={!item.name ? 'blue.500' : 'gray.900'} fontStyle={!item.name ? 'italic' : 'normal'}>
                            {item.name || "Click to name this design"}
                        </Heading>
                    </Box>
                    <Flex alignItems="center" gap={1}>
                    <Box
                        as="button"
                        onClick={() => handleToggle(item.id, item.isShare)}
                        p={2} borderRadius="full" transition="colors 0.2s" color={item.isShare ? "blue.500" : "gray.400"} _hover={{ bg: item.isShare ? "blue.50" : "gray.100" }}
                        title={item.isShare ? "Make Private" : "Make Public"}
                    >
                        {item.isShare ? <Eye size={20} /> : <EyeOff size={20} />}
                    </Box>
                    
                    <Box
                        as="button"
                        onClick={() => handleDelete(item.id)}
                        p={2} borderRadius="full" color="gray.400" transition="colors 0.2s" _hover={{ color: "red.500", bg: "red.50" }}
                        title="Delete Design"
                    >
                        <Trash2 size={20} />
                    </Box>
                </Flex>
                </Flex>
              </Flex>
            ))}
            
            {items?.length === 0 && (
                <Flex gridColumn="1 / -1" py={20} direction="column" alignItems="center" justify="center" borderRadius="2xl" borderWidth={2} borderStyle="dashed" borderColor="gray.200" color="gray.400">
                    <Text fontSize="lg" fontWeight="light">No designs found.</Text>
                    <Box asChild mt={4} borderRadius="full" bg="blue.600" px={6} py={2} fontSize="sm" fontWeight="medium" color="white" transition="colors 0.2s" _hover={{ bg: "blue.700" }}>
                        <a href="/customize">Create New Design</a>
                    </Box>
                </Flex>
            )}
            </Grid>
        </Box>
      </Flex>
    </MainNavgation>
  );
}
