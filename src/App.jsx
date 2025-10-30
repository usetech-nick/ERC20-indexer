import {
  Box,
  Button,
  Center,
  Flex,
  Heading,
  Image,
  Input,
  SimpleGrid,
  Text,
  Spinner,
  useToast,
  Skeleton,
  useBreakpointValue,
} from "@chakra-ui/react";
import { Alchemy, Network, Utils } from "alchemy-sdk";
import { useState } from "react";
import { ethers } from "ethers";

function App() {
  const [userAddress, setUserAddress] = useState("");
  const [isConnected, setIsConnected] = useState(false);
  const [results, setResults] = useState({ tokenBalances: [] });
  const [hasQueried, setHasQueried] = useState(false);
  const [tokenDataObjects, setTokenDataObjects] = useState([]);
  const [loading, setLoading] = useState(false);
  const toast = useToast();
  const columns = useBreakpointValue({ base: 1, md: 2, lg: 4 });

  async function connectWallet() {
    if (!window.ethereum) {
      toast({
        title: "MetaMask not found",
        description: "Please install MetaMask to use this feature.",
        status: "error",
        duration: 4000,
        isClosable: true,
      });
      return;
    }
    try {
      const provider = new ethers.providers.Web3Provider(window.ethereum);
      await provider.send("eth_requestAccounts", []);
      const signer = provider.getSigner();
      const address = await signer.getAddress();
      setUserAddress(address);
      setIsConnected(true);
      toast({
        title: "Wallet connected",
        description: "Successfully connected your wallet!",
        status: "success",
        duration: 3000,
        isClosable: true,
      });
    } catch (err) {
      toast({
        title: "Wallet connection failed",
        description: err.message,
        status: "error",
        duration: 4000,
        isClosable: true,
      });
      console.error(err);
    }
  }

  async function getTokenBalance() {
    if (!userAddress) {
      toast({
        title: "No address provided",
        description: "Please enter or connect your wallet address.",
        status: "warning",
        duration: 3000,
        isClosable: true,
      });
      return;
    }
    setLoading(true);
    try {
      const config = {
        apiKey: import.meta.env.VITE_ALCHEMY_API_KEY,
        network: Network.ETH_MAINNET,
      };
      const alchemy = new Alchemy(config);
      const data = await alchemy.core.getTokenBalances(userAddress);
      setResults(data);

      const tokenDataPromises = data.tokenBalances.map((balance) =>
        alchemy.core.getTokenMetadata(balance.contractAddress)
      );
      setTokenDataObjects(await Promise.all(tokenDataPromises));
      setHasQueried(true);
    } catch (err) {
      toast({
        title: "Fetch failed",
        description: "Could not fetch token balances.",
        status: "error",
        duration: 4000,
        isClosable: true,
      });
      setHasQueried(false);
    }
    setLoading(false);
  }

  return (
    <Box
      minHeight="100vh"
      width="100vw"
      bgGradient="linear(to-br, gray.900, blue.900)"
    >
      <Center py={12}>
        <Flex
          flexDir="column"
          align="center"
          boxShadow="2xl"
          rounded="2xl"
          p={8}
          pt={4}
          bg="whiteAlpha.100"
          w={["95vw", "80vw", "65vw", "55vw"]}
        >
          <Image
            src="https://assets.coingecko.com/coins/images/279/large/ethereum.png"
            boxSize="48px"
            mb={4}
            alt="Ethereum"
          />
          <Heading mt={2} mb={2} color="white" fontSize={["2xl", "3xl"]}>
            ERC-20 Token Indexer
          </Heading>
          <Text mb={8} color="gray.200" fontSize={["md", "lg"]}>
            Plug in an address or connect your wallet to view token balances.
          </Text>

          <Flex
            gap={4}
            direction={["column", "row"]}
            mb={4}
            w="100%"
            justify="center"
          >
            <Input
              value={userAddress}
              onChange={(e) => {
                setUserAddress(e.target.value);
                setIsConnected(false);
              }}
              color="black"
              variant="filled"
              bg="white"
              rounded="md"
              size="lg"
              textAlign="center"
              placeholder="Paste address or connect wallet"
              aria-label="Ethereum address"
              w={["90vw", "400px"]}
              maxW="100%"
            />
            <Button
              fontSize={["sm", "md", "lg"]}
              px={8}
              py={6}
              onClick={getTokenBalance}
              bgGradient="linear(to-r, blue.500, teal.400)"
              _hover={{ bgGradient: "linear(to-r, blue.600, teal.500)" }}
              color="white"
              rounded="md"
              minW="200px"
              isDisabled={loading}
            >
              {loading ? (
                <Spinner size="sm" color="white" />
              ) : (
                "Check ERC-20 Token Balances"
              )}
            </Button>
          </Flex>
          <Button
            w={["80vw", "320px"]}
            mt={2}
            mb={isConnected ? 2 : 6}
            py={5}
            fontSize={["md", "lg"]}
            onClick={connectWallet}
            bg="blackAlpha.800"
            color="white"
            rounded="md"
            _hover={{ bg: "blackAlpha.900" }}
          >
            Connect Wallet
          </Button>
          {isConnected && (
            <Box
              mt={2}
              mb={4}
              py={1}
              px={4}
              bg="teal.700"
              rounded="full"
              color="white"
              fontWeight="bold"
              fontSize={["sm", "md"]}
            >
              Connected: {userAddress.slice(0, 6)}...{userAddress.slice(-4)}
            </Box>
          )}

          <Heading color="white" mt={8} mb={4} fontSize={["lg", "xl"]}>
            ERC-20 Token Balances
          </Heading>
          {!loading && hasQueried && results.tokenBalances.length === 0 && (
            <Text color="gray.200" fontSize="lg">
              No ERC-20 token balances found for this address.
            </Text>
          )}
          <SimpleGrid
            columns={columns}
            spacing={6}
            w="100%"
            mt={2}
            minChildWidth="250px"
          >
            {loading
              ? Array.from({ length: columns || 4 }).map((_, i) => (
                  <Skeleton key={i} height="120px" rounded="lg" />
                ))
              : hasQueried &&
                results.tokenBalances.map((e, i) => (
                  <Box
                    key={e.contractAddress}
                    boxShadow="md"
                    p={4}
                    rounded="lg"
                    bg="whiteAlpha.200"
                    transition="all 0.2s"
                    _hover={{ boxShadow: "xl", bg: "teal.700" }}
                  >
                    <Image
                      src={tokenDataObjects[i]?.logo}
                      boxSize="44px"
                      mb={2}
                      alt={tokenDataObjects[i]?.symbol}
                      fallback={
                        <Box boxSize="44px" bg="gray.700" rounded="full" />
                      }
                    />
                    <Text fontSize="lg" fontWeight="bold" color="white">
                      {tokenDataObjects[i]?.symbol}
                    </Text>
                    <Text color="white">
                      {Utils.formatUnits(
                        e.tokenBalance,
                        tokenDataObjects[i]?.decimals
                      )}
                    </Text>
                  </Box>
                ))}
          </SimpleGrid>
          {!hasQueried && !loading && (
            <Text color="gray.300" mt={4}>
              Please make a query! This may take a few seconds...
            </Text>
          )}
        </Flex>
      </Center>
    </Box>
  );
}

export default App;
