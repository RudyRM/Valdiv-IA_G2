import { Checkbox, VStack, Text, Box, HStack, Button } from "@chakra-ui/react";
import { Collapse } from "@chakra-ui/transition";
import { FiHash } from "react-icons/fi";
import React, { useState } from "react";

interface CategorySelectorProps {
  categories: string[];
  selectedCategories: string[];
  onChangeCategories: (values: string[]) => void;
  isOpen: boolean;
}

export const CategorySelector: React.FC<CategorySelectorProps> = ({
  categories,
  selectedCategories,
  onChangeCategories,
  isOpen,
}) => {
  const [showCategories, setShowCategories] = useState(true);
  const borderColor = "gray.200";

  // Aplica la regla de "Todo" usando el valor checked que entrega Chakra v3
  const applyChange = (category: string, checked: boolean | "indeterminate") => {
    const isOn = checked === true;
    if (category === "Todo") {
      // Si activas "Todo" => solo "Todo"
      onChangeCategories(isOn ? ["Todo"] : ["Todo"]); // siempre vuelve a "Todo"
      return;
    }
    // Para categorías normales
    const withoutAll = selectedCategories.filter((c) => c !== "Todo");
    let next = withoutAll;

    if (isOn) {
      if (!next.includes(category)) next = [...next, category];
    } else {
      next = next.filter((c) => c !== category);
    }

    // Si queda vacío, vuelve a "Todo"
    onChangeCategories(next.length === 0 ? ["Todo"] : next);
  };

  return (
    <>
      <Button
        size="sm"
        variant="ghost"
        onClick={() => setShowCategories((v) => !v)}
        display="flex"
        alignItems="center"
        justifyContent={isOpen ? "flex-start" : "center"}
        mt={2}
        _hover={{ bg: "green.50" }}
      >
        <Box as={FiHash} w={4} h={4} mr={isOpen ? 2 : 0} />
        {isOpen ? "Categorías" : null}
      </Button>

      {isOpen && (
        <Collapse in={showCategories} animateOpacity>
          <Box
            mt={1}
            mb={2}
            p={2}
            border="1px solid"
            borderColor={borderColor}
            borderRadius="md"
            bg="gray.50"
            maxH="180px"
            overflowY="auto"
          >
            {categories.length === 0 ? (
              <Text fontSize="xs" color="gray.500">
                (No hay categorías)
              </Text>
            ) : (
              <VStack align="stretch" spacing={1}>
                {categories.map((cat) => (
                  <Checkbox.Root
                    key={cat}
                    checked={selectedCategories.includes(cat)}
                    // 👇 en v3: handler recibe checked
                    onCheckedChange={({ checked }) => applyChange(cat, checked)}
                  >
                    {/* Importante para accesibilidad y que el click funcione bien */}
                    <Checkbox.HiddenInput />
                    <HStack>
                      <Checkbox.Control>
                        <Checkbox.Indicator />
                      </Checkbox.Control>
                      <Checkbox.Label fontSize="sm">{cat}</Checkbox.Label>
                    </HStack>
                  </Checkbox.Root>
                ))}
              </VStack>
            )}
          </Box>
        </Collapse>
      )}
    </>
  );
};
