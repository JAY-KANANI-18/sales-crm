import { useState } from "react";
import { useNavigate } from "react-router";
import { useFetchData } from "../../hooks/useFetchData";
import { PurchaseOrder } from "./types/types";
import { Button } from "@mui/material";
import { LuPlus } from "react-icons/lu";
import { Table, TableBody, TableHeader, TableRow, TableCell } from "../../components/ui/table";

const PurchaseOrders = () => {
    const navigate = useNavigate();
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(10);

    const { data: purchaseOrders, isLoading } = useFetchData<PurchaseOrder[]>(`purchase-orders?page=${page}&limit=${limit}`);

    return (
        <div className="p-4 md:p-6 lg:p-8 min-h-screen bg-gray-50 dark:bg-gray-900">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">Purchase Orders</h1>
                <Button
                    variant="contained"
                    startIcon={<LuPlus />}
                    onClick={() => navigate("/purchase-orders/create")}
                    className="bg-brand-500 hover:bg-brand-600"
                >
                    Create Purchase Order
                </Button>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-lg shadow">
                {isLoading ? (
                    <div className="p-6">
                        <p className="text-gray-500 dark:text-gray-400">Loading...</p>
                    </div>
                ) : purchaseOrders && purchaseOrders.length > 0 ? (
                    <Table className="w-full">
                        <TableHeader>
                            <TableRow className="border-b border-gray-200 dark:border-gray-700">
                                <TableCell isHeader className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    PO Number
                                </TableCell>
                                <TableCell isHeader className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Date
                                </TableCell>
                                <TableCell isHeader className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Status
                                </TableCell>
                                <TableCell isHeader className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Actions
                                </TableCell>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {purchaseOrders.map((order) => (
                                <TableRow key={order.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                                    <TableCell className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                                        {order.purchaseOrderNumber}
                                    </TableCell>
                                    <TableCell className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                                        {new Date(order.date).toLocaleDateString()}
                                    </TableCell>
                                    <TableCell className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                                        <span className="capitalize">
                                            {order.status.toLowerCase().replace("_", " ")}
                                        </span>
                                    </TableCell>
                                    <TableCell className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                                        <div className="flex items-center gap-2">
                                            <Button
                                                variant="text"
                                                onClick={() => navigate(`/purchase-orders/view/${order.id}`)}
                                            >
                                                View
                                            </Button>
                                            <Button
                                                variant="text"
                                                onClick={() => navigate(`/purchase-orders/update/${order.id}`)}
                                            >
                                                Edit
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                ) : (
                    <div className="p-6">
                        <p className="text-gray-500 dark:text-gray-400">No purchase orders found.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default PurchaseOrders; 