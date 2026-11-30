/* eslint-disable react-refresh/only-export-components */

import {
    createContext,
    useContext,
    useState,
} from "react";

const CartContext = createContext(null);

export function CartProvider({ children }) {
    const [items, setItems] = useState([]);

    const addItem = (food) => {
        setItems((previousItems) => {
            const existing = previousItems.find(
                (item) => item.id === food.id
            );

            if (existing) {
                return previousItems.map((item) =>
                    item.id === food.id
                        ? {
                            ...item,
                            quantity: item.quantity + 1,
                        }
                        : item
                );
            }

            return [
                ...previousItems,
                {
                    ...food,
                    quantity: 1,
                },
            ];
        });
    };

    const cartCount = items.reduce(
        (total, item) => total + item.quantity,
        0
    );

    return (
        <CartContext.Provider
            value={{
                items,
                addItem,
                cartCount,
            }}
        >
            {children}
        </CartContext.Provider>
    );
}

export function useCart() {
    const context = useContext(CartContext);

    if (!context) {
        throw new Error(
            "useCart must be used inside CartProvider."
        );
    }

    return context;
}