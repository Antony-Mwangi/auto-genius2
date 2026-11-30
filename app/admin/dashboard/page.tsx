// "use client";

// import { useState, useEffect, useMemo } from "react";
// import { useRouter } from "next/navigation";
// import Link from "next/link";

// interface ProductForm {
//   id?: string;
//   name: string;
//   price: string;
//   category: string;
//   chassisNumber: string;
//   description: string;
//   quantity: number;
//   supplierAvailable: boolean;
//   supplierName: string;
//   supplierDeliveryTime: string;
//   supplierShippingCost: number;
//   shippingOptions?: {
//     air?: { enabled: boolean; deliveryTime: string; cost: number; description: string };
//     sea?: { enabled: boolean; deliveryTime: string; cost: number; description: string };
//   };
//   restockDate: string;
//   lowStockThreshold: number;
//   imageFile: File | null;
// }

// interface DBProduct {
//   _id: string;
//   name: string;
//   price: number;
//   category: string;
//   chassisNumber?: string | null;
//   description?: string;
//   imageUrl: string;
//   quantity: number;
//   supplierAvailable: boolean;
//   supplierName?: string;
//   supplierDeliveryTime?: string;
//   supplierShippingCost?: number;
//   shippingOptions?: {
//     air?: { enabled: boolean; deliveryTime: string; cost: number; description: string };
//     sea?: { enabled: boolean; deliveryTime: string; cost: number; description: string };
//   };
//   restockDate?: string;
//   lowStockThreshold?: number;
//   availabilityStatus?: string;
//   availabilityDisplay?: {
//     status: string;
//     badgeColor: string;
//     icon: string;
//     message: string;
//     quantity?: number;
//     deliveryEstimate?: string;
//     isLowStock?: boolean;
//     supplierName?: string;
//     shippingCost?: number;
//     shippingOptions?: Array<{
//       method: string;
//       label: string;
//       deliveryTime: string;
//       cost: number;
//       description: string;
//     }>;
//     restockDate?: string;
//     restockMessage?: string;
//   };
//   isPurchasable?: boolean;
//   isLowStock?: boolean;
//   quoteRequests?: Array<{
//     _id: string;
//     customerName: string;
//     email: string;
//     phone: string;
//     quantity: number;
//     shippingMethod: 'air' | 'sea';
//     message: string;
//     status: 'pending' | 'contacted' | 'ordered' | 'fulfilled';
//     requestedAt: string;
//     contactedAt?: string;
//     notes?: string;
//   }>;
// }

// type OrderStatus = "Pending" | "Processed" | "Dispatched" | "Delivered";

// interface OrderNotification {
//   id: string;
//   mongoId: string;
//   customerName: string;
//   phone: string;
//   paymentMethod: string;
//   items: string;
//   total: number;
//   time: string;
//   status: OrderStatus;
// }

// export default function AdminDashboardPage() {
//   const router = useRouter();
//   const [activeTab, setActiveTab] = useState<"products" | "orders" | "quotes">("products");
//   const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

//   // 1. PRODUCT & INVENTORY MANAGEMENT STATES
//   const [dbProducts, setDbProducts] = useState<DBProduct[]>([]);
//   const [searchQuery, setSearchQuery] = useState("");
//   const [searchFilter, setSearchFilter] = useState<"name" | "chassis" | "category" | "all">("all");
//   const [isEditing, setIsEditing] = useState(false);
//   const [product, setProduct] = useState<ProductForm>({
//     name: "",
//     price: "",
//     category: "",
//     chassisNumber: "",
//     description: "",
//     quantity: 0,
//     supplierAvailable: false,
//     supplierName: "",
//     supplierDeliveryTime: "10-21 business days",
//     supplierShippingCost: 0,
//     shippingOptions: {
//       air: { enabled: true, deliveryTime: "3-7 business days", cost: 0, description: "Express shipping by air freight" },
//       sea: { enabled: true, deliveryTime: "20-35 business days", cost: 0, description: "Standard shipping by sea freight" }
//     },
//     restockDate: "",
//     lowStockThreshold: 5,
//     imageFile: null,
//   });
//   const [productLoading, setProductLoading] = useState(false);
//   const [productMessage, setProductMessage] = useState<{ text: string; isError: boolean } | null>(null);

//   // 2. LIVE ORDER STATES & TICKETING
//   const [orders, setOrders] = useState<OrderNotification[]>([]);
//   const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);

//   // 3. QUOTE REQUESTS STATES
//   const [quoteRequests, setQuoteRequests] = useState<any[]>([]);
//   const [quoteLoading, setQuoteLoading] = useState(false);
//   const [selectedProductQuotes, setSelectedProductQuotes] = useState<any>(null);

//   // Filter products based on search query
//   const filteredProducts = useMemo(() => {
//     if (!searchQuery.trim()) return dbProducts;
    
//     const query = searchQuery.toLowerCase().trim();
    
//     return dbProducts.filter(product => {
//       switch (searchFilter) {
//         case "name":
//           return product.name.toLowerCase().includes(query);
//         case "chassis":
//           return (product.chassisNumber || "").toLowerCase().includes(query);
//         case "category":
//           return product.category.toLowerCase().includes(query);
//         case "all":
//         default:
//           return (
//             product.name.toLowerCase().includes(query) ||
//             (product.chassisNumber || "").toLowerCase().includes(query) ||
//             product.category.toLowerCase().includes(query) ||
//             (product.description || "").toLowerCase().includes(query)
//           );
//       }
//     });
//   }, [dbProducts, searchQuery, searchFilter]);

//   const fetchInventory = async () => {
//     try {
//       const res = await fetch("/api/products");
//       if (res.ok) {
//         const data = await res.json();
//         setDbProducts(data);
//       }
//     } catch (err) {
//       console.error("Failed to sync client inventory view", err);
//     }
//   };

//   const fetchLiveOrders = async () => {
//     try {
//       const res = await fetch("/api/orders");
//       if (res.ok) {
//         const data = await res.json();
//         const formatted: OrderNotification[] = data.map((o: any) => ({
//           id: o._id.substring(o._id.length - 6).toUpperCase(),
//           mongoId: o._id,
//           customerName: o.customerName,
//           phone: o.phone,
//           paymentMethod: o.paymentMethod || "Cash on Delivery",
//           items: o.itemsSummary,
//           total: o.total,
//           time: new Date(o.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + " (" + new Date(o.createdAt).toLocaleDateString() + ")",
//           status: o.status || "Pending"
//         }));
//         setOrders(formatted);
//       }
//     } catch (err) {
//       console.error("Live order background sync failed:", err);
//     }
//   };

//   const fetchQuoteRequests = async () => {
//     try {
//       const res = await fetch("/api/products/quote/all");
//       if (res.ok) {
//         const data = await res.json();
//         setQuoteRequests(data);
//       }
//     } catch (err) {
//       console.error("Failed to fetch quote requests:", err);
//     }
//   };

//   useEffect(() => {
//     fetchInventory();
//     fetchLiveOrders();
//     fetchQuoteRequests();

//     const syncInterval = setInterval(fetchLiveOrders, 8000);
//     return () => clearInterval(syncInterval);
//   }, []);

//   const getOrderCounts = () => {
//     return {
//       pending: orders.filter(o => o.status === "Pending").length,
//       processed: orders.filter(o => o.status === "Processed").length,
//       dispatched: orders.filter(o => o.status === "Dispatched").length,
//       delivered: orders.filter(o => o.status === "Delivered").length,
//     };
//   };

//   const counts = getOrderCounts();

//   // Count pending quote requests
//   const pendingQuotes = quoteRequests.filter(q => q.status === 'pending').length;

//   const handleLogout = async () => {
//     try {
//       const res = await fetch("/api/admin/logout", { method: "POST" });
//       if (res.ok) {
//         router.push("/admin/login");
//         router.refresh();
//         setTimeout(() => { window.location.href = "/admin/login"; }, 100);
//       }
//     } catch (err) {
//       console.error("Logout failed:", err);
//     }
//   };

//   const startEditMode = (item: DBProduct) => {
//     setIsEditing(true);
//     setProduct({
//       id: item._id,
//       name: item.name,
//       price: item.price.toString(),
//       category: item.category,
//       chassisNumber: item.chassisNumber || "",
//       description: item.description || "",
//       quantity: item.quantity || 0,
//       supplierAvailable: item.supplierAvailable || false,
//       supplierName: item.supplierName || "",
//       supplierDeliveryTime: item.supplierDeliveryTime || "10-21 business days",
//       supplierShippingCost: item.supplierShippingCost || 0,
//       shippingOptions: item.shippingOptions || {
//         air: { enabled: true, deliveryTime: "3-7 business days", cost: 0, description: "Express shipping by air freight" },
//         sea: { enabled: true, deliveryTime: "20-35 business days", cost: 0, description: "Standard shipping by sea freight" }
//       },
//       restockDate: item.restockDate ? new Date(item.restockDate).toISOString().split('T')[0] : "",
//       lowStockThreshold: item.lowStockThreshold || 5,
//       imageFile: null,
//     });
//     setProductMessage(null);
//     window.scrollTo({ top: 0, behavior: "smooth" });
//   };

//   const cancelEditMode = () => {
//     setIsEditing(false);
//     setProduct({ 
//       name: "", 
//       price: "", 
//       category: "", 
//       chassisNumber: "",
//       description: "",
//       quantity: 0,
//       supplierAvailable: false,
//       supplierName: "",
//       supplierDeliveryTime: "10-21 business days",
//       supplierShippingCost: 0,
//       shippingOptions: {
//         air: { enabled: true, deliveryTime: "3-7 business days", cost: 0, description: "Express shipping by air freight" },
//         sea: { enabled: true, deliveryTime: "20-35 business days", cost: 0, description: "Standard shipping by sea freight" }
//       },
//       restockDate: "",
//       lowStockThreshold: 5,
//       imageFile: null 
//     });
//     setProductMessage(null);
//     const fileInput = document.getElementById("file-upload-input") as HTMLInputElement;
//     if (fileInput) fileInput.value = "";
//   };

//   // Helper function to update shipping options without TypeScript errors
//   const updateShippingOption = (type: 'air' | 'sea', field: string, value: any) => {
//     setProduct(prev => {
//       const currentOptions = prev.shippingOptions || {
//         air: { enabled: true, deliveryTime: "3-7 business days", cost: 0, description: "Express shipping by air freight" },
//         sea: { enabled: true, deliveryTime: "20-35 business days", cost: 0, description: "Standard shipping by sea freight" }
//       };

//       const updatedOption = {
//         ...currentOptions[type],
//         [field]: value
//       };

//       return {
//         ...prev,
//         shippingOptions: {
//           ...currentOptions,
//           [type]: updatedOption
//         }
//       };
//     });
//   };

//   const toggleShippingOption = (type: 'air' | 'sea') => {
//     setProduct(prev => {
//       const currentOptions = prev.shippingOptions || {
//         air: { enabled: true, deliveryTime: "3-7 business days", cost: 0, description: "Express shipping by air freight" },
//         sea: { enabled: true, deliveryTime: "20-35 business days", cost: 0, description: "Standard shipping by sea freight" }
//       };

//       const currentEnabled = currentOptions[type]?.enabled ?? true;

//       return {
//         ...prev,
//         shippingOptions: {
//           ...currentOptions,
//           [type]: {
//             ...currentOptions[type],
//             enabled: !currentEnabled
//           }
//         }
//       };
//     });
//   };

//   const handleProductSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     if (!isEditing && !product.imageFile) {
//       setProductMessage({ text: "Please select an asset image file to upload.", isError: true });
//       return;
//     }

//     setProductLoading(true);
//     setProductMessage(null);

//     const data = new FormData();
//     data.append("name", product.name);
//     data.append("price", product.price);
//     data.append("category", product.category);
    
//     if (product.chassisNumber && product.chassisNumber.trim()) {
//       data.append("chassisNumber", product.chassisNumber.trim());
//     }
//     data.append("description", product.description.trim());
    
//     data.append("quantity", product.quantity.toString());
//     data.append("supplierAvailable", product.supplierAvailable ? "true" : "false");
//     if (product.supplierAvailable) {
//       data.append("supplierName", product.supplierName);
//       data.append("supplierDeliveryTime", product.supplierDeliveryTime);
//       data.append("supplierShippingCost", product.supplierShippingCost.toString());
      
//       // Shipping options - Air and Sea
//       if (product.shippingOptions) {
//         data.append("shippingOptions[air][enabled]", product.shippingOptions.air?.enabled ? "true" : "false");
//         data.append("shippingOptions[air][deliveryTime]", product.shippingOptions.air?.deliveryTime || "3-7 business days");
//         data.append("shippingOptions[air][cost]", (product.shippingOptions.air?.cost || 0).toString());
//         data.append("shippingOptions[air][description]", product.shippingOptions.air?.description || "Express shipping by air freight");
        
//         data.append("shippingOptions[sea][enabled]", product.shippingOptions.sea?.enabled ? "true" : "false");
//         data.append("shippingOptions[sea][deliveryTime]", product.shippingOptions.sea?.deliveryTime || "20-35 business days");
//         data.append("shippingOptions[sea][cost]", (product.shippingOptions.sea?.cost || 0).toString());
//         data.append("shippingOptions[sea][description]", product.shippingOptions.sea?.description || "Standard shipping by sea freight");
//       }
//     }
//     if (product.restockDate) {
//       data.append("restockDate", product.restockDate);
//     }
//     data.append("lowStockThreshold", product.lowStockThreshold.toString());
    
//     if (product.id) data.append("id", product.id);
//     if (product.imageFile) data.append("image", product.imageFile);

//     try {
//       const targetMethod = isEditing ? "PUT" : "POST";
//       const res = await fetch("/api/products", { method: targetMethod, body: data });
//       const result = await res.json();

//       if (res.ok) {
//         setProductMessage({ text: isEditing ? "Spare part modified successfully!" : "Spare part cataloged successfully!", isError: false });
//         cancelEditMode();
//         fetchInventory();
//         setSearchQuery(""); // Reset search after adding/editing
//       } else {
//         setProductMessage({ text: result.message || "Failed to catalog part.", isError: true });
//       }
//     } catch (err) {
//       setProductMessage({ text: "Data sync network error.", isError: true });
//     } finally {
//       setProductLoading(false);
//     }
//   };

//   const handleProductDelete = async (id: string) => {
//     if (!confirm("Are you sure you want to delete this spare part item permanently?")) return;

//     try {
//       const res = await fetch(`/api/products?id=${id}`, { method: "DELETE" });
//       const result = await res.json();

//       if (res.ok) {
//         setProductMessage({ text: "Product removed from index.", isError: false });
//         fetchInventory();
//         if (product.id === id) cancelEditMode();
//       } else {
//         setProductMessage({ text: result.message || "Failed to delete item.", isError: true });
//       }
//     } catch (err) {
//       setProductMessage({ text: "Network communication error during deletion.", isError: true });
//     }
//   };

//   const updateOrderStatus = async (orderId: string, mongoId: string, newStatus: OrderStatus) => {
//     if (updatingOrderId) return;
    
//     setUpdatingOrderId(orderId);
//     try {
//       const res = await fetch("/api/orders", {
//         method: "PUT",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ id: mongoId, status: newStatus }),
//       });

//       if (res.ok) {
//         setOrders(prev => prev.map(o => 
//           o.id === orderId ? { ...o, status: newStatus } : o
//         ));
//       } else {
//         const errorData = await res.json();
//         alert(`Failed to update status: ${errorData.message || "Unknown error"}`);
//       }
//     } catch (err) {
//       console.error("Order update failure:", err);
//       alert("Network error while updating order status.");
//     } finally {
//       setUpdatingOrderId(null);
//     }
//   };

//   const updateQuoteStatus = async (quoteId: string, productId: string, newStatus: string) => {
//     try {
//       const res = await fetch("/api/products/quote/update", {
//         method: "PUT",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ quoteId, productId, status: newStatus }),
//       });

//       if (res.ok) {
//         fetchQuoteRequests();
//         fetchInventory();
//       } else {
//         alert("Failed to update quote status");
//       }
//     } catch (error) {
//       console.error("Update quote error:", error);
//       alert("Network error while updating quote status");
//     }
//   };

//   const getStatusBadgeConfig = (status: OrderStatus) => {
//     const configs = {
//       Pending: { bg: "bg-orange-500/10", border: "border-orange-500/20", text: "text-orange-400", dot: "bg-orange-500" },
//       Processed: { bg: "bg-blue-500/10", border: "border-blue-500/20", text: "text-blue-400", dot: "bg-blue-500" },
//       Dispatched: { bg: "bg-purple-500/10", border: "border-purple-500/20", text: "text-purple-400", dot: "bg-purple-500" },
//       Delivered: { bg: "bg-green-500/10", border: "border-green-500/20", text: "text-green-400", dot: "bg-green-500" },
//     };
//     return configs[status];
//   };

//   const getNextStatus = (currentStatus: OrderStatus): OrderStatus | null => {
//     const flow: OrderStatus[] = ["Pending", "Processed", "Dispatched", "Delivered"];
//     const currentIndex = flow.indexOf(currentStatus);
//     return currentIndex < flow.length - 1 ? flow[currentIndex + 1] : null;
//   };

//   const getStatusProgress = (status: OrderStatus): number => {
//     const flow: OrderStatus[] = ["Pending", "Processed", "Dispatched", "Delivered"];
//     const index = flow.indexOf(status);
//     return ((index + 1) / flow.length) * 100;
//   };

//   const getAvailabilityBadge = (item: DBProduct) => {
//     const display = item.availabilityDisplay || {
//       status: 'Unknown',
//       badgeColor: 'gray',
//       icon: '❓',
//       message: 'Availability unknown'
//     };

//     const colorMap = {
//       green: {
//         bg: 'bg-green-500/10',
//         border: 'border-green-500/20',
//         text: 'text-green-400',
//         dot: 'bg-green-500'
//       },
//       blue: {
//         bg: 'bg-blue-500/10',
//         border: 'border-blue-500/20',
//         text: 'text-blue-400',
//         dot: 'bg-blue-500'
//       },
//       red: {
//         bg: 'bg-red-500/10',
//         border: 'border-red-500/20',
//         text: 'text-red-400',
//         dot: 'bg-red-500'
//       },
//       gray: {
//         bg: 'bg-gray-500/10',
//         border: 'border-gray-500/20',
//         text: 'text-gray-400',
//         dot: 'bg-gray-500'
//       }
//     };

//     const colors = colorMap[display.badgeColor as keyof typeof colorMap] || colorMap.gray;

//     return (
//       <span className={`inline-flex items-center gap-1.5 text-[10px] font-bold ${colors.text} ${colors.bg} ${colors.border} border px-2.5 py-1 rounded-md`}>
//         <span className={`w-1.5 h-1.5 rounded-full ${colors.dot} ${display.badgeColor === 'green' ? 'animate-pulse' : ''}`}></span>
//         {display.icon} {display.status}
//         {item.isLowStock && (
//           <span className="text-[8px] text-yellow-400 ml-1">⚠️ Low Stock</span>
//         )}
//       </span>
//     );
//   };

//   // Helper function to render shipping options safely
//   const renderShippingOptions = (item: DBProduct) => {
//     if (!item.availabilityDisplay?.shippingOptions || item.availabilityDisplay.shippingOptions.length === 0) {
//       return null;
//     }

//     return (
//       <div className="text-[8px] text-gray-500">
//         {item.availabilityDisplay.shippingOptions.map((opt, idx) => {
//           const total = item.availabilityDisplay?.shippingOptions?.length || 0;
//           return (
//             <span key={idx}>
//               {opt.method === 'air' ? '✈️' : '🚢'} {opt.deliveryTime}
//               {idx < total - 1 ? ' | ' : ''}
//             </span>
//           );
//         })}
//       </div>
//     );
//   };

//   return (
//     <main className="min-h-screen bg-[#0b0f14] text-white flex flex-col md:flex-row antialiased font-sans">
      
//       {/* MOBILE HEADER RESPONSIVE TOGGLE */}
//       <header className="w-full bg-[#111827] border-b border-white/10 p-4 flex items-center justify-between md:hidden shrink-0 z-50 sticky top-0">
//         <div>
//           <span className="text-lg font-black text-orange-500 tracking-wider">AUTOGENIUS</span>
//           <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest block">Admin Terminal</span>
//         </div>
//         <button 
//           onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} 
//           className="p-2 bg-white/5 border border-white/10 rounded-xl text-gray-400 focus:text-white transition"
//           aria-label="Toggle navigation menu"
//         >
//           {isMobileMenuOpen ? (
//             <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
//               <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
//             </svg>
//           ) : (
//             <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
//               <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
//             </svg>
//           )}
//         </button>
//       </header>

//       {/* SIDEBAR NAVIGATION HUB */}
//       <aside className={`w-full md:w-64 bg-[#111827] border-r border-white/10 flex flex-col justify-between shrink-0 
//         ${isMobileMenuOpen ? "fixed top-[61px] inset-x-0 bottom-0 z-40 block bg-[#111827]" : "hidden md:flex"} 
//         transition-all duration-300 md:sticky md:top-0 md:h-screen`}
//       >
//         <div className="flex flex-col h-full justify-between">
//           <div>
//             <div className="p-6 border-b border-white/10 hidden md:block">
//               <span className="text-xl font-black text-orange-500 tracking-wider block">AUTOGENIUS</span>
//               <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Admin Terminal</span>
//             </div>
            
//             <nav className="p-4 space-y-2">
//               <button 
//                 onClick={() => { setActiveTab("products"); setIsMobileMenuOpen(false); }} 
//                 className={`w-full text-left p-3.5 rounded-xl font-semibold text-sm transition flex items-center gap-3 cursor-pointer ${activeTab === "products" ? "bg-orange-500 text-white shadow-lg shadow-orange-500/10" : "text-gray-400 hover:bg-white/5"}`}
//               >
//                 <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
//                   <path strokeLinecap="round" strokeLinejoin="round" d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.325.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 0 1 1.37.49l1.296 2.247a1.125 1.125 0 0 1-.26 1.43l-1.003.777c-.293.228-.425.621-.347.983.008.037.017.075.023.113.03.177.03.358 0 .535-.006.038-.015.076-.023.113-.078.362.054.755.347.983l1.003.777a1.125 1.125 0 0 1 .26 1.43l-1.296 2.247a1.125 1.125 0 0 1-1.37.49l-1.216-.456a1.125 1.125 0 0 0-1.076.124a6.47 6.47 0 0 1-.22.128c-.331.183-.581.495-.644.869l-.213 1.281c-.09.543-.56.94-1.11.94h-2.594c-.55 0-1.019-.398-1.11-.94l-.213-1.281a1.125 1.125 0 0 0-.646-.87a6.52 6.52 0 0 1-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 0 1-1.369-.49l-1.297-2.247a1.125 1.125 0 0 1 .26-1.43l1.004-.777c.292-.228.424-.621.346-.983a6.525 6.525 0 0 1-.022-.113a5.27 5.27 0 0 1 0-.535c.007-.038.016-.076.022-.113.078-.362-.054-.755-.346-.983L4.316 9.74a1.125 1.125 0 0 1-.26-1.43L5.353 6.06a1.125 1.125 0 0 1 1.369-.49l1.217.456c.356.133.751.072 1.076-.124.072-.044.146-.086.22-.128c.332-.183.582-.495.646-.869L9.593 3.94Z" />
//                   <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
//                 </svg>
//                 <span>Spare Parts Hub</span>
//               </button>
              
//               <button 
//                 onClick={() => { setActiveTab("orders"); setIsMobileMenuOpen(false); }} 
//                 className={`w-full text-left p-3.5 rounded-xl font-semibold text-sm transition flex items-center justify-between cursor-pointer ${activeTab === "orders" ? "bg-orange-500 text-white shadow-lg shadow-orange-500/10" : "text-gray-400 hover:bg-white/5"}`}
//               >
//                 <span className="flex items-center gap-3">
//                   <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
//                     <path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082a23.848 23.848 0 0 0 5.454-1.31A8.967 8.967 0 0 1 18 9.75V9A6 6 0 0 0 6 9v.75a8.967 8.967 0 0 1-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 0 1-5.714 0m5.714 0a3 3 0 1 1-5.714 0" />
//                   </svg>
//                   <span>Live Orders</span>
//                   {counts.pending > 0 && <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse inline-block" />}
//                 </span>
//                 {counts.pending > 0 && <span className="bg-red-500 text-white text-xs px-2.5 py-0.5 rounded-full font-bold">{counts.pending}</span>}
//               </button>

//               <button 
//                 onClick={() => { setActiveTab("quotes"); setIsMobileMenuOpen(false); }} 
//                 className={`w-full text-left p-3.5 rounded-xl font-semibold text-sm transition flex items-center justify-between cursor-pointer ${activeTab === "quotes" ? "bg-orange-500 text-white shadow-lg shadow-orange-500/10" : "text-gray-400 hover:bg-white/5"}`}
//               >
//                 <span className="flex items-center gap-3">
//                   <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
//                     <path strokeLinecap="round" strokeLinejoin="round" d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.25 18.75 5.972 5.972 0 013 16.305A9.764 9.764 0 012.25 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z" />
//                   </svg>
//                   <span>Quote Requests</span>
//                   {pendingQuotes > 0 && <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse inline-block" />}
//                 </span>
//                 {pendingQuotes > 0 && <span className="bg-blue-500 text-white text-xs px-2.5 py-0.5 rounded-full font-bold">{pendingQuotes}</span>}
//               </button>
//             </nav>
//           </div>
          
//           <div className="p-4 border-t border-white/10 space-y-3 bg-[#111827]">
//             <Link href="/shop" className="text-center text-xs text-gray-300 hover:text-white transition py-2.5 bg-white/5 hover:bg-white/10 border border-white/5 rounded-xl font-bold flex items-center justify-center gap-2 w-full">
//               <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
//                 <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
//                 <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
//               </svg>
//               Open Storefront
//             </Link>
//             <button onClick={handleLogout} className="w-full bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500 hover:text-white text-xs font-bold py-2.5 rounded-xl transition cursor-pointer flex items-center justify-center gap-2">
//               <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
//                 <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0 0 13.5 3h-6a2.25 2.25 0 0 0-2.25 2.25v13.5A2.25 2.25 0 0 0 7.5 21h6a2.25 2.25 0 0 0 2.25-2.25V15m3 0 3-3m0 0-3-3m3 3H9" />
//               </svg>
//               Disconnect Terminal
//             </button>
//           </div>
//         </div>
//       </aside>

//       {/* WORKSPACE AREA */}
//       <section className="flex-1 p-4 sm:p-6 md:p-10 max-w-5xl mx-auto w-full overflow-hidden">
        
//         {/* ==================== MODULE 1: INVENTORY MANAGEMENT ==================== */}
//         {activeTab === "products" && (
//           <div className="space-y-6 sm:space-y-10">
//             <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-white/5 pb-4 sm:pb-6">
//               <div>
//                 <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">{isEditing ? "Modify Catalog Item" : "Catalog Spare Parts"}</h1>
//                 <p className="text-gray-400 text-xs sm:text-sm mt-1">Manage, update, and deploy components directly into the storefront database index.</p>
//               </div>
//               {isEditing && (
//                 <button onClick={cancelEditMode} className="bg-white/5 border border-white/10 hover:bg-white/10 px-4 py-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 self-start sm:self-center">
//                   <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
//                     <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
//                   </svg>
//                   Cancel Edit
//                 </button>
//               )}
//             </div>

//             {productMessage && (
//               <div className={`p-4 rounded-xl text-sm font-semibold border ${productMessage.isError ? "bg-red-500/10 border-red-500/30 text-red-400" : "bg-green-500/10 border-green-500/30 text-green-400"}`}>
//                 {productMessage.text}
//               </div>
//             )}

//             {/* PRODUCT INPUT FORM */}
//             <form onSubmit={handleProductSubmit} className="bg-[#111827] border border-orange-500/10 rounded-2xl p-5 sm:p-8 space-y-5 shadow-xl relative">
//               {isEditing && <div className="absolute top-0 left-0 right-0 h-1 bg-orange-500 rounded-t-2xl" />}
              
//               <div>
//                 <label className="block text-xs font-bold uppercase text-gray-400 tracking-wider mb-2">Part Name / Model</label>
//                 <input 
//                   type="text" 
//                   required 
//                   placeholder="e.g., Toyota Hilux Brake Pads (Front)" 
//                   value={product.name} 
//                   onChange={e => setProduct(prev => ({ ...prev, name: e.target.value }))} 
//                   className="w-full bg-[#1a1f2e] border border-white/10 rounded-xl p-3 outline-none text-sm font-bold text-white placeholder-gray-500 focus:border-orange-500 transition" 
//                 />
//               </div>

//               <div>
//                 <label className="block text-xs font-bold uppercase text-gray-400 tracking-wider mb-2">
//                   Chassis Number <span className="text-gray-500 text-[10px]">(Optional)</span>
//                 </label>
//                 <input 
//                   type="text" 
//                   placeholder="e.g., JTEBU17F780123456 (optional)" 
//                   value={product.chassisNumber} 
//                   onChange={e => setProduct(prev => ({ ...prev, chassisNumber: e.target.value }))} 
//                   className="w-full bg-[#1a1f2e] border border-white/10 rounded-xl p-3 outline-none text-sm font-bold text-white placeholder-gray-500 focus:border-orange-500 transition font-mono" 
//                 />
//                 <p className="text-[10px] text-gray-500 mt-1">Optional unique identifier for customer searches</p>
//               </div>

//               <div>
//                 <label className="block text-xs font-bold uppercase text-gray-400 tracking-wider mb-2">Product Description</label>
//                 <textarea 
//                   placeholder="e.g., High-quality ceramic brake pads with excellent stopping power" 
//                   value={product.description} 
//                   onChange={e => setProduct(prev => ({ ...prev, description: e.target.value }))} 
//                   className="w-full bg-[#1a1f2e] border border-white/10 rounded-xl p-3 outline-none text-sm font-bold text-white placeholder-gray-500 focus:border-orange-500 transition min-h-[80px] resize-y" 
//                 />
//               </div>

//               {/* INVENTORY MANAGEMENT SECTION */}
//               <div className="border border-white/10 rounded-xl p-4 space-y-4">
//                 <h3 className="text-xs font-bold uppercase text-gray-400 tracking-wider flex items-center gap-2">
//                   <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
//                     <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5M12 3.75v6.75m0 0l-3-3m3 3l3-3" />
//                   </svg>
//                   Inventory Management
//                 </h3>

//                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
//                   <div>
//                     <label className="block text-xs font-bold uppercase text-gray-400 tracking-wider mb-2">
//                       Stock Quantity
//                     </label>
//                     <input
//                       type="number"
//                       min="0"
//                       required
//                       placeholder="0"
//                       value={product.quantity}
//                       onChange={e => setProduct(prev => ({ ...prev, quantity: parseInt(e.target.value) || 0 }))}
//                       className="w-full bg-[#1a1f2e] border border-white/10 rounded-xl p-3 outline-none text-sm font-bold text-white focus:border-orange-500 transition"
//                     />
//                     <p className="text-[10px] text-gray-500 mt-1">Current quantity in local inventory</p>
//                   </div>
                  
//                   <div>
//                     <label className="block text-xs font-bold uppercase text-gray-400 tracking-wider mb-2">
//                       Low Stock Threshold
//                     </label>
//                     <input
//                       type="number"
//                       min="0"
//                       placeholder="5"
//                       value={product.lowStockThreshold}
//                       onChange={e => setProduct(prev => ({ ...prev, lowStockThreshold: parseInt(e.target.value) || 5 }))}
//                       className="w-full bg-[#1a1f2e] border border-white/10 rounded-xl p-3 outline-none text-sm font-bold text-white focus:border-orange-500 transition"
//                     />
//                     <p className="text-[10px] text-gray-500 mt-1">Alert when stock falls below this number</p>
//                   </div>
//                 </div>

//                 <div className="flex items-center gap-4 pt-2">
//                   <label className="text-xs font-bold uppercase text-gray-400 tracking-wider">
//                     Available from Supplier
//                   </label>
//                   <button
//                     type="button"
//                     onClick={() => setProduct(prev => ({ ...prev, supplierAvailable: !prev.supplierAvailable }))}
//                     className={`relative w-12 h-6 rounded-full transition ${product.supplierAvailable ? 'bg-blue-500' : 'bg-white/20'}`}
//                   >
//                     <div className={`absolute top-0.5 w-5 h-5 rounded-full bg-white transition ${product.supplierAvailable ? 'right-0.5' : 'left-0.5'}`} />
//                   </button>
//                   <span className="text-xs text-gray-400">
//                     {product.supplierAvailable ? 'Yes' : 'No'}
//                   </span>
//                 </div>

//                 {/* Supplier Details - Show when supplierAvailable is true */}
//                 {product.supplierAvailable && (
//                   <div className="border border-blue-500/20 bg-blue-500/5 rounded-xl p-4 space-y-3">
//                     <h4 className="text-xs font-bold text-blue-400 uppercase tracking-wider">
//                       International Supplier Details
//                     </h4>
//                     <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
//                       <div>
//                         <label className="block text-[10px] uppercase text-gray-400 tracking-wider mb-1">
//                           Supplier Name
//                         </label>
//                         <input
//                           type="text"
//                           placeholder="e.g., AutoParts Japan"
//                           value={product.supplierName}
//                           onChange={e => setProduct(prev => ({ ...prev, supplierName: e.target.value }))}
//                           className="w-full bg-[#0b0f14] border border-white/10 rounded-xl p-2 outline-none text-sm text-white focus:border-orange-500 transition"
//                         />
//                       </div>
//                       <div>
//                         <label className="block text-[10px] uppercase text-gray-400 tracking-wider mb-1">
//                           Delivery Time
//                         </label>
//                         <input
//                           type="text"
//                           placeholder="e.g., 10-21 business days"
//                           value={product.supplierDeliveryTime}
//                           onChange={e => setProduct(prev => ({ ...prev, supplierDeliveryTime: e.target.value }))}
//                           className="w-full bg-[#0b0f14] border border-white/10 rounded-xl p-2 outline-none text-sm text-white focus:border-orange-500 transition"
//                         />
//                       </div>
//                       <div>
//                         <label className="block text-[10px] uppercase text-gray-400 tracking-wider mb-1">
//                           Shipping Cost (Ksh)
//                         </label>
//                         <input
//                           type="number"
//                           min="0"
//                           placeholder="0"
//                           value={product.supplierShippingCost}
//                           onChange={e => setProduct(prev => ({ ...prev, supplierShippingCost: parseFloat(e.target.value) || 0 }))}
//                           className="w-full bg-[#0b0f14] border border-white/10 rounded-xl p-2 outline-none text-sm text-white focus:border-orange-500 transition"
//                         />
//                       </div>
//                     </div>

//                     {/* SHIPPING OPTIONS - Air and Sea Freight */}
//                     <div className="border-t border-blue-500/20 pt-3 mt-2">
//                       <h5 className="text-[10px] font-bold text-blue-400 uppercase tracking-wider mb-2">Shipping Options</h5>
                      
//                       {/* Air Freight */}
//                       <div className="border border-white/10 rounded-xl p-3 mb-2">
//                         <div className="flex items-center justify-between">
//                           <div className="flex items-center gap-2">
//                             <span className="text-lg">✈️</span>
//                             <span className="text-xs font-bold text-white">Air Freight</span>
//                           </div>
//                           <button
//                             type="button"
//                             onClick={() => toggleShippingOption('air')}
//                             className={`relative w-10 h-5 rounded-full transition ${product.shippingOptions?.air?.enabled !== false ? 'bg-blue-500' : 'bg-white/20'}`}
//                           >
//                             <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition ${product.shippingOptions?.air?.enabled !== false ? 'right-0.5' : 'left-0.5'}`} />
//                           </button>
//                         </div>
//                         {product.shippingOptions?.air?.enabled !== false && (
//                           <div className="grid grid-cols-2 gap-2 mt-2">
//                             <div>
//                               <label className="block text-[8px] uppercase text-gray-400 tracking-wider mb-1">Delivery Time</label>
//                               <input
//                                 type="text"
//                                 placeholder="3-7 business days"
//                                 value={product.shippingOptions?.air?.deliveryTime || "3-7 business days"}
//                                 onChange={e => updateShippingOption('air', 'deliveryTime', e.target.value)}
//                                 className="w-full bg-[#0b0f14] border border-white/10 rounded-xl p-2 outline-none text-xs text-white focus:border-orange-500 transition"
//                               />
//                             </div>
//                             <div>
//                               <label className="block text-[8px] uppercase text-gray-400 tracking-wider mb-1">Cost (Ksh)</label>
//                               <input
//                                 type="number"
//                                 min="0"
//                                 placeholder="0"
//                                 value={product.shippingOptions?.air?.cost || 0}
//                                 onChange={e => updateShippingOption('air', 'cost', parseFloat(e.target.value) || 0)}
//                                 className="w-full bg-[#0b0f14] border border-white/10 rounded-xl p-2 outline-none text-xs text-white focus:border-orange-500 transition"
//                               />
//                             </div>
//                           </div>
//                         )}
//                       </div>

//                       {/* Sea Freight */}
//                       <div className="border border-white/10 rounded-xl p-3">
//                         <div className="flex items-center justify-between">
//                           <div className="flex items-center gap-2">
//                             <span className="text-lg">🚢</span>
//                             <span className="text-xs font-bold text-white">Sea Freight</span>
//                           </div>
//                           <button
//                             type="button"
//                             onClick={() => toggleShippingOption('sea')}
//                             className={`relative w-10 h-5 rounded-full transition ${product.shippingOptions?.sea?.enabled !== false ? 'bg-blue-500' : 'bg-white/20'}`}
//                           >
//                             <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition ${product.shippingOptions?.sea?.enabled !== false ? 'right-0.5' : 'left-0.5'}`} />
//                           </button>
//                         </div>
//                         {product.shippingOptions?.sea?.enabled !== false && (
//                           <div className="grid grid-cols-2 gap-2 mt-2">
//                             <div>
//                               <label className="block text-[8px] uppercase text-gray-400 tracking-wider mb-1">Delivery Time</label>
//                               <input
//                                 type="text"
//                                 placeholder="20-35 business days"
//                                 value={product.shippingOptions?.sea?.deliveryTime || "20-35 business days"}
//                                 onChange={e => updateShippingOption('sea', 'deliveryTime', e.target.value)}
//                                 className="w-full bg-[#0b0f14] border border-white/10 rounded-xl p-2 outline-none text-xs text-white focus:border-orange-500 transition"
//                               />
//                             </div>
//                             <div>
//                               <label className="block text-[8px] uppercase text-gray-400 tracking-wider mb-1">Cost (Ksh)</label>
//                               <input
//                                 type="number"
//                                 min="0"
//                                 placeholder="0"
//                                 value={product.shippingOptions?.sea?.cost || 0}
//                                 onChange={e => updateShippingOption('sea', 'cost', parseFloat(e.target.value) || 0)}
//                                 className="w-full bg-[#0b0f14] border border-white/10 rounded-xl p-2 outline-none text-xs text-white focus:border-orange-500 transition"
//                               />
//                             </div>
//                           </div>
//                         )}
//                       </div>
//                     </div>
//                   </div>
//                 )}

//                 {/* Restock Date - Show when out of stock and no supplier */}
//                 {product.quantity === 0 && !product.supplierAvailable && (
//                   <div>
//                     <label className="block text-xs font-bold uppercase text-gray-400 tracking-wider mb-2">
//                       Expected Restock Date
//                     </label>
//                     <input
//                       type="date"
//                       value={product.restockDate}
//                       onChange={e => setProduct(prev => ({ ...prev, restockDate: e.target.value }))}
//                       className="w-full bg-[#1a1f2e] border border-white/10 rounded-xl p-3 outline-none text-sm text-white focus:border-orange-500 transition"
//                     />
//                     <p className="text-[10px] text-gray-500 mt-1">When will this product be available again?</p>
//                   </div>
//                 )}
//               </div>

//               <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
//                 <div>
//                   <label className="block text-xs font-bold uppercase text-gray-400 tracking-wider mb-2">Retail Price (Ksh)</label>
//                   <input 
//                     type="number" 
//                     required 
//                     placeholder="4500" 
//                     value={product.price} 
//                     onChange={e => setProduct(prev => ({ ...prev, price: e.target.value }))} 
//                     className="w-full bg-[#1a1f2e] border border-white/10 rounded-xl p-3 outline-none text-sm font-bold text-white placeholder-gray-500 focus:border-orange-500 transition" 
//                   />
//                 </div>
//                 <div>
//                   <label className="block text-xs font-bold uppercase text-gray-400 tracking-wider mb-2">Category Assignment</label>
//                   <select
//                     required
//                     value={product.category}
//                     onChange={e => setProduct(prev => ({ ...prev, category: e.target.value }))}
//                     className="w-full bg-[#1a1f2e] border border-white/10 rounded-xl p-3 outline-none text-sm font-bold text-white placeholder-gray-500 focus:border-orange-500 transition appearance-none cursor-pointer"
//                   >
//                     <option value="" className="text-gray-400">Select a category...</option>
//                     <option value="Brakes" className="text-white">Brakes</option>
//                     <option value="Suspension & Frame" className="text-white">Suspension & Frame</option>
//                     <option value="Bearings & Seals" className="text-white">Bearings & Seals</option>
//                     <option value="Chassis & Others" className="text-white">Chassis & Others</option>
//                     <option value="Engine Component" className="text-white">Engine Component</option>
//                     <option value="Filters" className="text-white">Filters</option>
//                     <option value="Lubricants" className="text-white">Lubricants</option>
//                     <option value="Steering System" className="text-white">Steering System</option>
//                     <option value="Transmission & Wheels" className="text-white">Transmission & Wheels</option>
//                     <option value="Body & Electrical" className="text-white">Body & Electrical</option>
//                   </select>
//                 </div>
//               </div>

//               <div>
//                 <label className="block text-xs font-bold uppercase text-gray-400 tracking-wider mb-2">{isEditing ? "Replace Reference Image (Optional)" : "Part Asset Reference Image"}</label>
//                 <input 
//                   id="file-upload-input" 
//                   type="file" 
//                   required={!isEditing} 
//                   accept="image/*" 
//                   onChange={e => setProduct(prev => ({ ...prev, imageFile: e.target.files?.[0] || null }))} 
//                   className="w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-orange-500/10 file:text-orange-400 hover:file:bg-orange-500 hover:file:text-white p-2 border border-dashed border-white/10 rounded-xl bg-[#0b0f14] cursor-pointer transition" 
//                 />
//               </div>

//               <button type="submit" disabled={productLoading} className="w-full bg-orange-500 hover:bg-orange-400 text-white font-extrabold py-3.5 rounded-xl text-sm transition disabled:opacity-50 shadow-lg cursor-pointer">
//                 {productLoading ? "Syncing Operations..." : isEditing ? "Save Configuration Changes" : "Publish to Storefront"}
//               </button>
//             </form>

//             {/* LIVE INVENTORY DATA CONTENT DISPLAY */}
//             <div className="space-y-4 pt-2">
//               <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
//                 <div className="flex items-center gap-2">
//                   <h2 className="text-xl font-extrabold tracking-tight text-white">Active Inventory Catalog ({filteredProducts.length})</h2>
//                   {searchQuery && (
//                     <span className="text-xs text-gray-400 bg-white/5 px-2 py-0.5 rounded-full">
//                       {filteredProducts.length} of {dbProducts.length}
//                     </span>
//                   )}
//                 </div>
                
//                 {/* Search Bar - Admin can search their added products */}
//                 <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
//                   <div className="relative flex-1 sm:min-w-[200px]">
//                     <input
//                       type="text"
//                       placeholder="Search products..."
//                       value={searchQuery}
//                       onChange={(e) => setSearchQuery(e.target.value)}
//                       className="w-full bg-[#1a1f2e] border border-white/10 rounded-xl px-4 py-2 pl-9 outline-none text-sm text-white placeholder-gray-500 focus:border-orange-500 transition"
//                     />
//                     <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
//                       <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
//                     </svg>
//                     {searchQuery && (
//                       <button
//                         onClick={() => setSearchQuery("")}
//                         className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white transition"
//                       >
//                         <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
//                           <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
//                         </svg>
//                       </button>
//                     )}
//                   </div>
                  
//                   {/* Search Filter Dropdown */}
//                   <select
//                     value={searchFilter}
//                     onChange={(e) => setSearchFilter(e.target.value as any)}
//                     className="bg-[#1a1f2e] border border-white/10 rounded-xl px-3 py-2 outline-none text-sm text-white focus:border-orange-500 transition appearance-none cursor-pointer"
//                   >
//                     <option value="all">All Fields</option>
//                     <option value="name">Part Name</option>
//                     <option value="chassis">Chassis Number</option>
//                     <option value="category">Category</option>
//                   </select>
//                 </div>
//               </div>
              
//               {/* DESKTOP VIEW MAPPED TO TABLE */}
//               <div className="hidden sm:block bg-[#111827] border border-white/10 rounded-2xl overflow-hidden shadow-2xl">
//                 <div className="overflow-x-auto">
//                   <table className="w-full text-left border-collapse text-sm">
//                     <thead>
//                       <tr className="border-b border-white/10 bg-white/5 text-gray-400 text-xs font-bold uppercase tracking-wider">
//                         <th className="p-4">Asset Image</th>
//                         <th className="p-4">Part Details</th>
//                         <th className="p-4">Chassis</th>
//                         <th className="p-4">Availability</th>
//                         <th className="p-4">Stock</th>
//                         <th className="p-4">Category</th>
//                         <th className="p-4">Price</th>
//                         <th className="p-4 text-right">Actions Matrix</th>
//                       </tr>
//                     </thead>
//                     <tbody className="divide-y divide-white/5 font-medium">
//                       {filteredProducts.length > 0 ? (
//                         filteredProducts.map(item => (
//                           <tr key={item._id} className="hover:bg-white/5 transition group">
//                             <td className="p-4 w-20">
//                               <img src={item.imageUrl} alt={item.name} className="w-12 h-12 object-cover rounded-lg border border-white/10 bg-[#0b0f14]" onError={e => { (e.currentTarget as HTMLImageElement).src = "https://images.unsplash.com/photo-1486006920555-c77dce18193b?auto=format&fit=crop&w=100&q=80"; }} />
//                             </td>
//                             <td className="p-4">
//                               <div className="font-bold text-white text-sm">{item.name}</div>
//                               {item.description && (
//                                 <div className="text-gray-400 text-xs mt-0.5 line-clamp-1">{item.description}</div>
//                               )}
//                               {item.quoteRequests && item.quoteRequests.length > 0 && (
//                                 <div className="text-[9px] text-blue-400 mt-1">
//                                   📩 {item.quoteRequests.filter(q => q.status === 'pending').length} pending quote requests
//                                 </div>
//                               )}
//                             </td>
//                             <td className="p-4">
//                               {item.chassisNumber ? (
//                                 <span className="text-xs font-mono bg-orange-500/10 text-orange-400 border border-orange-500/20 px-2 py-1 rounded-md font-bold">
//                                   {item.chassisNumber}
//                                 </span>
//                               ) : (
//                                 <span className="text-xs text-gray-500 italic">—</span>
//                               )}
//                             </td>
//                             <td className="p-4">
//                               <div className="flex flex-col gap-1">
//                                 {getAvailabilityBadge(item)}
//                                 {item.availabilityDisplay?.message && (
//                                   <span className="text-[9px] text-gray-500">{item.availabilityDisplay.message}</span>
//                                 )}
//                                 {renderShippingOptions(item)}
//                               </div>
//                             </td>
//                             <td className="p-4">
//                               <div className="flex flex-col">
//                                 <span className={`font-bold ${item.quantity === 0 ? 'text-red-400' : item.quantity <= (item.lowStockThreshold || 5) ? 'text-yellow-400' : 'text-green-400'}`}>
//                                   {item.quantity}
//                                 </span>
//                                 {item.supplierAvailable && (
//                                   <span className="text-[9px] text-blue-400">+ Supplier</span>
//                                 )}
//                               </div>
//                             </td>
//                             <td className="p-4"><span className="text-xs bg-white/5 text-orange-400 border border-white/10 px-2.5 py-0.5 rounded-md font-bold">{item.category}</span></td>
//                             <td className="p-4 font-black text-white">Ksh {item.price.toLocaleString()}</td>
//                             <td className="p-4 text-right space-x-2 whitespace-nowrap">
//                               <button onClick={() => startEditMode(item)} className="text-xs font-bold px-3 py-1.5 rounded-lg border border-orange-500/20 bg-orange-500/10 text-orange-400 hover:bg-orange-500 hover:text-white transition cursor-pointer inline-flex items-center gap-1">
//                                 <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
//                                   <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L6.832 19.82a4.5 4.5 0 0 1-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 0 1 1.13-1.897L16.863 4.487Zm0 0L19.5 7.125" />
//                                 </svg>
//                                 Edit
//                               </button>
//                               <button onClick={() => handleProductDelete(item._id)} className="text-xs font-bold px-3 py-1.5 rounded-lg border border-red-500/20 bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white transition cursor-pointer inline-flex items-center gap-1">
//                                 <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
//                                   <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
//                                 </svg>
//                                 Delete
//                               </button>
//                             </td>
//                           </tr>
//                         ))
//                       ) : (
//                         <tr>
//                           <td colSpan={8} className="p-8 text-center text-gray-400">
//                             {searchQuery ? `No products match "${searchQuery}"` : "No registered physical components sitting inside the live MongoDB database cluster."}
//                           </td>
//                         </tr>
//                       )}
//                     </tbody>
//                   </table>
//                 </div>
//               </div>

//               {/* MOBILE VIEW GRID RESPONSIVE CARDS */}
//               <div className="grid grid-cols-1 gap-4 sm:hidden">
//                 {filteredProducts.length > 0 ? (
//                   filteredProducts.map(item => (
//                     <div key={item._id} className="bg-[#111827] border border-white/10 rounded-2xl p-4 flex flex-col gap-3 shadow-md">
//                       <div className="flex gap-3 items-start">
//                         <img src={item.imageUrl} alt={item.name} className="w-14 h-14 object-cover rounded-xl border border-white/10 bg-[#0b0f14]" onError={e => { (e.currentTarget as HTMLImageElement).src = "https://images.unsplash.com/photo-1486006920555-c77dce18193b?auto=format&fit=crop&w=100&q=80"; }} />
//                         <div className="min-w-0 flex-1">
//                           <h4 className="font-bold text-white text-sm line-clamp-2">{item.name}</h4>
//                           {item.chassisNumber ? (
//                             <span className="text-[10px] font-mono text-orange-400 block truncate">#{item.chassisNumber}</span>
//                           ) : (
//                             <span className="text-[9px] text-gray-500 italic">No chassis number</span>
//                           )}
//                           {item.description && (
//                             <p className="text-[10px] text-gray-400 line-clamp-1 mt-0.5">{item.description}</p>
//                           )}
//                         </div>
//                       </div>
//                       <div className="flex flex-wrap items-center gap-2 border-t border-white/5 pt-3">
//                         {getAvailabilityBadge(item)}
//                         <span className="text-xs bg-white/5 text-orange-400 border border-white/10 px-2 py-0.5 rounded-md font-bold">{item.category}</span>
//                         <span className="text-sm font-black text-white ml-auto">Ksh {item.price.toLocaleString()}</span>
//                       </div>
//                       <div className="flex items-center justify-between text-xs">
//                         <span className="text-gray-400">Stock: <span className={`font-bold ${item.quantity === 0 ? 'text-red-400' : 'text-white'}`}>{item.quantity}</span></span>
//                         {item.supplierAvailable && (
//                           <span className="text-blue-400">🌍 Supplier</span>
//                         )}
//                       </div>
//                       <div className="flex gap-2">
//                         <button onClick={() => startEditMode(item)} className="flex-1 text-xs font-bold px-3 py-2 rounded-xl border border-orange-500/20 bg-orange-500/10 text-orange-400 transition cursor-pointer flex items-center justify-center gap-1">
//                           <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
//                             <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L6.832 19.82a4.5 4.5 0 0 1-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 0 1 1.13-1.897L16.863 4.487Zm0 0L19.5 7.125" />
//                           </svg>
//                           Edit
//                         </button>
//                         <button onClick={() => handleProductDelete(item._id)} className="flex-1 text-xs font-bold px-3 py-2 rounded-xl border border-red-500/20 bg-red-500/10 text-red-400 transition cursor-pointer flex items-center justify-center gap-1">
//                           <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
//                             <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
//                           </svg>
//                           Delete
//                         </button>
//                       </div>
//                     </div>
//                   ))
//                 ) : (
//                   <div className="text-center py-12 bg-[#111827] border border-white/10 rounded-2xl text-gray-400 text-xs">
//                     {searchQuery ? `No products match "${searchQuery}"` : "No components sitting inside the cluster."}
//                   </div>
//                 )}
//               </div>
//             </div>
//           </div>
//         )}

//         {/* ==================== MODULE 2: ORDER NOTIFICATION FEED ==================== */}
//         {activeTab === "orders" && (
//           <div className="space-y-6">
//             <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-white/5 pb-4 sm:pb-6">
//               <div>
//                 <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">Live Dispatch Tickets</h1>
//                 <p className="text-gray-400 text-xs sm:text-sm mt-1">Real-time incoming client checkout store metrics with full lifecycle tracking.</p>
//               </div>
//               <div className="flex flex-wrap gap-2">
//                 <span className="bg-orange-500/10 border border-orange-500/20 text-orange-400 text-[10px] font-black px-2.5 py-1 rounded-full">Pending: {counts.pending}</span>
//                 <span className="bg-blue-500/10 border border-blue-500/20 text-blue-400 text-[10px] font-black px-2.5 py-1 rounded-full">Processed: {counts.processed}</span>
//                 <span className="bg-purple-500/10 border border-purple-500/20 text-purple-400 text-[10px] font-black px-2.5 py-1 rounded-full">Dispatched: {counts.dispatched}</span>
//                 <span className="bg-green-500/10 border border-green-500/20 text-green-400 text-[10px] font-black px-2.5 py-1 rounded-full">Delivered: {counts.delivered}</span>
//               </div>
//             </div>
            
//             <div className="space-y-4">
//               {orders.length > 0 ? (
//                 orders.map(order => {
//                   const statusConfig = getStatusBadgeConfig(order.status);
//                   const nextStatus = getNextStatus(order.status);
//                   const progress = getStatusProgress(order.status);
//                   const isUpdating = updatingOrderId === order.id;

//                   return (
//                     <div key={order.id} className={`border rounded-2xl p-4 sm:p-5 shadow-xl transition flex flex-col gap-4 relative overflow-hidden ${order.status === "Pending" ? "bg-[#1f1d1a] border-orange-500/30" : "bg-[#111827] border-white/10"}`}>
//                       {order.status === "Pending" && <div className="absolute top-0 left-0 bottom-0 w-1 bg-orange-500" />}
                      
//                       <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
//                         <div className="space-y-2 flex-1 w-full">
//                           <div className="flex flex-wrap items-center gap-2">
//                             <span className="font-mono text-[10px] sm:text-[11px] font-bold text-orange-400 bg-orange-500/10 px-2 py-0.5 rounded border border-orange-500/20">#{order.id}</span>
//                             <h3 className="font-bold text-sm sm:text-base text-white">{order.customerName}</h3>
//                             <span className="text-[11px] text-gray-400 font-medium">• {order.time}</span>
                            
//                             <span className={`text-[9px] sm:text-[10px] font-black px-2 py-0.5 rounded uppercase tracking-wider ${
//                               order.paymentMethod === "M-Pesa" 
//                                 ? "bg-green-500/10 border border-green-500/20 text-green-400" 
//                                 : "bg-blue-500/10 border border-blue-500/20 text-blue-400"
//                             }`}>
//                               {order.paymentMethod === "M-Pesa" ? "M-Pesa" : "COD"}
//                             </span>
//                           </div>
                          
//                           <p className="text-xs sm:text-sm text-gray-300 font-medium">Bought: <span className="text-white font-bold">{order.items}</span></p>
                          
//                           <div className="flex flex-col sm:flex-row sm:gap-6 gap-1 text-xs text-gray-400 pt-1 border-t border-white/5 sm:border-0 sm:pt-0">
//                             <p>Phone: <span className="text-gray-200 font-mono font-bold">{order.phone}</span></p>
//                             <p>Total: <span className="text-orange-400 font-black">Ksh {order.total.toLocaleString()}</span></p>
//                           </div>
//                         </div>
                        
//                         <div className="shrink-0 w-full md:w-auto flex flex-col sm:flex-row items-center gap-3 border-t border-white/5 pt-3 md:border-0 md:pt-0">
//                           {/* Status Badge with Progress Indicator */}
//                           <div className="w-full md:w-auto">
//                             <div className={`flex items-center gap-2 ${statusConfig.bg} ${statusConfig.border} border px-3 py-2 rounded-xl`}>
//                               <span className={`w-2 h-2 rounded-full ${statusConfig.dot} animate-pulse`} />
//                               <span className={`text-xs font-bold ${statusConfig.text}`}>{order.status}</span>
//                               <span className="text-[10px] text-gray-500 font-mono">({Math.round(progress)}%)</span>
//                             </div>
//                             {/* Progress bar */}
//                             <div className="w-full mt-1.5 h-1 bg-white/5 rounded-full overflow-hidden">
//                               <div 
//                                 className={`h-full transition-all duration-500 ${
//                                   order.status === "Delivered" ? "bg-green-500" :
//                                   order.status === "Dispatched" ? "bg-purple-500" :
//                                   order.status === "Processed" ? "bg-blue-500" : "bg-orange-500"
//                                 }`}
//                                 style={{ width: `${progress}%` }}
//                               />
//                             </div>
//                           </div>

//                           {/* Action Buttons */}
//                           <div className="flex gap-2 w-full md:w-auto">
//                             {nextStatus && (
//                               <button 
//                                 onClick={() => updateOrderStatus(order.id, order.mongoId, nextStatus)} 
//                                 disabled={isUpdating}
//                                 className="flex-1 md:flex-none bg-white/5 hover:bg-white/10 border border-white/10 text-white text-xs font-extrabold px-4 py-2.5 rounded-xl transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-1.5"
//                               >
//                                 {isUpdating ? (
//                                   <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
//                                     <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
//                                     <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
//                                   </svg>
//                                 ) : (
//                                   <>
//                                     <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
//                                       <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 18.75a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 0 1-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m3 0h1.125a1.125 1.125 0 0 0 1.125-1.125V9.75M8.25 4.5h8.25a2.25 2.25 0 0 1 2.25 2.25v7.5m-15 0h15m-15 0v-7.5A2.25 2.25 0 0 1 5.25 4.5h3" />
//                                     </svg>
//                                     Mark {nextStatus}
//                                   </>
//                                 )}
//                               </button>
//                             )}
//                           </div>
//                         </div>
//                       </div>

//                       {/* Status Flow Indicators */}
//                       <div className="flex items-center gap-2 pt-2 border-t border-white/5">
//                         {["Pending", "Processed", "Dispatched", "Delivered"].map((stage, index) => {
//                           const isCompleted = order.status === stage;
//                           const isPast = getStatusProgress(order.status) > ((index + 1) / 4) * 100;
//                           const statusColors = {
//                             Pending: "text-orange-400",
//                             Processed: "text-blue-400",
//                             Dispatched: "text-purple-400",
//                             Delivered: "text-green-400"
//                           };
                          
//                           return (
//                             <div key={stage} className="flex items-center gap-1.5">
//                               <div className={`flex items-center gap-1.5 ${isCompleted || isPast ? statusColors[stage as OrderStatus] : "text-gray-600"}`}>
//                                 <span className={`w-1.5 h-1.5 rounded-full ${isCompleted || isPast ? "bg-current" : "bg-gray-600"}`} />
//                                 <span className={`text-[9px] font-bold ${isCompleted || isPast ? "opacity-100" : "opacity-40"}`}>
//                                   {stage}
//                                 </span>
//                               </div>
//                               {index < 3 && (
//                                 <span className={`text-[8px] ${isPast ? "text-gray-500" : "text-gray-700"}`}>→</span>
//                               )}
//                             </div>
//                           );
//                         })}
//                       </div>
//                     </div>
//                   );
//                 })
//               ) : (
//                 <div className="text-center py-16 bg-[#111827] border border-white/10 rounded-2xl text-gray-400 text-sm font-medium">
//                   No order checkout entries registered inside the database ledger.
//                 </div>
//               )}
//             </div>
//           </div>
//         )}

//         {/* ==================== MODULE 3: QUOTE REQUESTS ==================== */}
//         {activeTab === "quotes" && (
//           <div className="space-y-6">
//             <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-white/5 pb-4 sm:pb-6">
//               <div>
//                 <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">Quote Requests</h1>
//                 <p className="text-gray-400 text-xs sm:text-sm mt-1">Manage customer quote requests for out-of-stock products.</p>
//               </div>
//               <button 
//                 onClick={fetchQuoteRequests}
//                 className="bg-white/5 border border-white/10 hover:bg-white/10 px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2"
//               >
//                 <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
//                   <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99" />
//                 </svg>
//                 Refresh
//               </button>
//             </div>

//             {quoteRequests.length === 0 ? (
//               <div className="text-center py-16 bg-[#111827] border border-white/10 rounded-2xl text-gray-400 text-sm font-medium">
//                 No quote requests yet.
//               </div>
//             ) : (
//               <div className="space-y-4">
//                 {quoteRequests.map((request: any) => (
//                   <div key={request._id} className="bg-[#111827] border border-white/10 rounded-2xl p-4 sm:p-5 shadow-xl transition hover:border-orange-500/20">
//                     <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
//                       <div className="space-y-2 flex-1">
//                         <div className="flex flex-wrap items-center gap-2">
//                           <h3 className="font-bold text-sm sm:text-base text-white">{request.customerName}</h3>
//                           <span className={`text-[9px] font-black px-2 py-0.5 rounded uppercase tracking-wider ${
//                             request.status === 'pending' ? 'bg-yellow-500/10 border border-yellow-500/20 text-yellow-400' :
//                             request.status === 'contacted' ? 'bg-blue-500/10 border border-blue-500/20 text-blue-400' :
//                             request.status === 'ordered' ? 'bg-purple-500/10 border border-purple-500/20 text-purple-400' :
//                             'bg-green-500/10 border border-green-500/20 text-green-400'
//                           }`}>
//                             {request.status}
//                           </span>
//                         </div>
//                         <p className="text-xs text-gray-400">
//                           Product: <span className="text-white font-bold">{request.productName}</span>
//                         </p>
//                         <p className="text-xs text-gray-400">
//                           Quantity: <span className="text-white font-bold">{request.quantity}</span>
//                         </p>
//                         <div className="flex flex-wrap gap-3 text-xs text-gray-400">
//                           <span>📧 {request.email}</span>
//                           <span>📱 {request.phone}</span>
//                           <span>📅 {new Date(request.requestedAt).toLocaleString()}</span>
//                         </div>
//                         {request.message && (
//                           <p className="text-xs text-gray-300 bg-[#0b0f14] p-2 rounded-lg mt-1">
//                             <span className="text-gray-500">Message:</span> {request.message}
//                           </p>
//                         )}
//                       </div>
//                       <div className="shrink-0 w-full md:w-auto flex flex-wrap gap-2">
//                         <a
//                           href={`https://wa.me/${request.phone.replace(/\D/g, '')}?text=Hello%20${encodeURIComponent(request.customerName)}%2C%20Thank%20you%20for%20your%20quote%20request%20for%20${encodeURIComponent(request.productName)}.%20We%20are%20currently%20checking%20availability%20and%20will%20get%20back%20to%20you%20shortly.`}
//                           target="_blank"
//                           rel="noopener noreferrer"
//                           className="bg-green-500/20 hover:bg-green-500/30 border border-green-500/20 text-green-400 text-xs font-bold px-3 py-2 rounded-xl transition cursor-pointer flex items-center gap-1.5"
//                         >
//                           <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
//                             <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
//                           </svg>
//                           WhatsApp
//                         </a>
//                         {request.status === 'pending' && (
//                           <>
//                             <button
//                               onClick={() => updateQuoteStatus(request._id, request.productId, 'contacted')}
//                               className="bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/20 text-blue-400 text-xs font-bold px-3 py-2 rounded-xl transition cursor-pointer flex items-center gap-1.5"
//                             >
//                               Mark Contacted
//                             </button>
//                             <button
//                               onClick={() => updateQuoteStatus(request._id, request.productId, 'ordered')}
//                               className="bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/20 text-purple-400 text-xs font-bold px-3 py-2 rounded-xl transition cursor-pointer flex items-center gap-1.5"
//                             >
//                               Mark Ordered
//                             </button>
//                           </>
//                         )}
//                         {request.status === 'contacted' && (
//                           <button
//                             onClick={() => updateQuoteStatus(request._id, request.productId, 'ordered')}
//                             className="bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/20 text-purple-400 text-xs font-bold px-3 py-2 rounded-xl transition cursor-pointer flex items-center gap-1.5"
//                           >
//                             Mark Ordered
//                           </button>
//                         )}
//                         {(request.status === 'ordered' || request.status === 'contacted') && (
//                           <button
//                             onClick={() => updateQuoteStatus(request._id, request.productId, 'fulfilled')}
//                             className="bg-green-500/10 hover:bg-green-500/20 border border-green-500/20 text-green-400 text-xs font-bold px-3 py-2 rounded-xl transition cursor-pointer flex items-center gap-1.5"
//                           >
//                             Mark Fulfilled
//                           </button>
//                         )}
//                       </div>
//                     </div>
//                   </div>
//                 ))}
//               </div>
//             )}
//           </div>
//         )}
//       </section>
//     </main>
//   );
// }








"use client";

import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

interface ProductImage {
  url: string;
  publicId?: string;
  width?: number;
  height?: number;
  isPrimary?: boolean;
}

interface ProductVariant {
  _id?: string;
  name: string;
  unit: string;
  price: number;
  quantity: number;
  sku?: string;
  isDefault?: boolean;
  supplierAvailable?: boolean;
  supplierName?: string;
}

interface ProductForm {
  id?: string;
  name: string;
  price: string;
  category: string;
  chassisNumber: string;
  description: string;
  quantity: number;
  supplierAvailable: boolean;
  supplierName: string;
  supplierDeliveryTime: string;
  supplierShippingCost: number;
  shippingOptions?: {
    air?: { enabled: boolean; deliveryTime: string; cost: number; description: string };
    sea?: { enabled: boolean; deliveryTime: string; cost: number; description: string };
  };
  restockDate: string;
  lowStockThreshold: number;
  imageFile: File | null;
  imageFiles: File[];
  existingImages: string[];
  primaryImageIndex: number;
  variants: ProductVariant[];
}

interface DBProduct {
  _id: string;
  name: string;
  price: number;
  category: string;
  chassisNumber?: string | null;
  description?: string;
  imageUrl: string;
  images?: ProductImage[];
  variants?: ProductVariant[];
  quantity: number;
  supplierAvailable: boolean;
  supplierName?: string;
  supplierDeliveryTime?: string;
  supplierShippingCost?: number;
  shippingOptions?: {
    air?: { enabled: boolean; deliveryTime: string; cost: number; description: string };
    sea?: { enabled: boolean; deliveryTime: string; cost: number; description: string };
  };
  restockDate?: string;
  lowStockThreshold?: number;
  availabilityStatus?: string;
  availabilityDisplay?: {
    status: string;
    badgeColor: string;
    icon: string;
    message: string;
    quantity?: number;
    deliveryEstimate?: string;
    isLowStock?: boolean;
    supplierName?: string;
    shippingCost?: number;
    shippingOptions?: Array<{
      method: string;
      label: string;
      deliveryTime: string;
      cost: number;
      description: string;
    }>;
    restockDate?: string;
    restockMessage?: string;
  };
  isPurchasable?: boolean;
  isLowStock?: boolean;
  quoteRequests?: Array<{
    _id: string;
    customerName: string;
    email: string;
    phone: string;
    quantity: number;
    shippingMethod: 'air' | 'sea';
    message: string;
    status: 'pending' | 'contacted' | 'ordered' | 'fulfilled';
    requestedAt: string;
    contactedAt?: string;
    notes?: string;
  }>;
}

type OrderStatus = "Pending" | "Processed" | "Dispatched" | "Delivered";

interface OrderNotification {
  id: string;
  mongoId: string;
  customerName: string;
  phone: string;
  paymentMethod: string;
  items: string;
  total: number;
  time: string;
  status: OrderStatus;
  paymentStatus: "unpaid" | "pending" | "paid" | "failed";
  mpesaReceipt: string | null;
  generatedReceipt: string | null;
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"products" | "orders" | "quotes">("products");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // 1. PRODUCT & INVENTORY MANAGEMENT STATES
  const [dbProducts, setDbProducts] = useState<DBProduct[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchFilter, setSearchFilter] = useState<"name" | "chassis" | "category" | "all">("all");
  const [isEditing, setIsEditing] = useState(false);
  const [product, setProduct] = useState<ProductForm>({
    name: "",
    price: "",
    category: "",
    chassisNumber: "",
    description: "",
    quantity: 0,
    supplierAvailable: false,
    supplierName: "",
    supplierDeliveryTime: "10-21 business days",
    supplierShippingCost: 0,
    shippingOptions: {
      air: { enabled: true, deliveryTime: "3-7 business days", cost: 0, description: "Express shipping by air freight" },
      sea: { enabled: true, deliveryTime: "20-35 business days", cost: 0, description: "Standard shipping by sea freight" }
    },
    restockDate: "",
    lowStockThreshold: 5,
    imageFile: null,
    imageFiles: [],
    existingImages: [],
    primaryImageIndex: 0,
    variants: []
  });
  const [productLoading, setProductLoading] = useState(false);
  const [productMessage, setProductMessage] = useState<{ text: string; isError: boolean } | null>(null);

  // 2. LIVE ORDER STATES & TICKETING
  const [orders, setOrders] = useState<OrderNotification[]>([]);
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);

  // 3. QUOTE REQUESTS STATES
  const [quoteRequests, setQuoteRequests] = useState<any[]>([]);
  const [quoteLoading, setQuoteLoading] = useState(false);
  const [selectedProductQuotes, setSelectedProductQuotes] = useState<any>(null);

  // Filter products based on search query
  const filteredProducts = useMemo(() => {
    if (!searchQuery.trim()) return dbProducts;
    
    const query = searchQuery.toLowerCase().trim();
    
    return dbProducts.filter(product => {
      switch (searchFilter) {
        case "name":
          return product.name.toLowerCase().includes(query);
        case "chassis":
          return (product.chassisNumber || "").toLowerCase().includes(query);
        case "category":
          return product.category.toLowerCase().includes(query);
        case "all":
        default:
          return (
            product.name.toLowerCase().includes(query) ||
            (product.chassisNumber || "").toLowerCase().includes(query) ||
            product.category.toLowerCase().includes(query) ||
            (product.description || "").toLowerCase().includes(query)
          );
      }
    });
  }, [dbProducts, searchQuery, searchFilter]);

  const fetchInventory = async () => {
    try {
      const res = await fetch("/api/products");
      if (res.ok) {
        const data = await res.json();
        setDbProducts(data);
      }
    } catch (err) {
      console.error("Failed to sync client inventory view", err);
    }
  };

  const fetchLiveOrders = async () => {
    try {
      const res = await fetch("/api/orders");
      if (res.ok) {
        const data = await res.json();
        const formatted: OrderNotification[] = data.map((o: any) => ({
          id: o._id.substring(o._id.length - 6).toUpperCase(),
          mongoId: o._id,
          customerName: o.customerName,
          phone: o.phone,
          paymentMethod: o.paymentMethod || "Cash on Delivery",
          items: o.itemsSummary,
          total: o.total,
          time: new Date(o.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + " (" + new Date(o.createdAt).toLocaleDateString() + ")",
          status: o.status || "Pending",
          paymentStatus: o.paymentStatus || "unpaid",
          mpesaReceipt: o.mpesaReceipt || null,
          generatedReceipt: o.generatedReceipt || null
        }));
        setOrders(formatted);
      }
    } catch (err) {
      console.error("Live order background sync failed:", err);
    }
  };

  const fetchQuoteRequests = async () => {
    try {
      const res = await fetch("/api/products/quote/all");
      if (res.ok) {
        const data = await res.json();
        setQuoteRequests(data);
      }
    } catch (err) {
      console.error("Failed to fetch quote requests:", err);
    }
  };

  useEffect(() => {
    fetchInventory();
    fetchLiveOrders();
    fetchQuoteRequests();

    const syncInterval = setInterval(fetchLiveOrders, 8000);
    return () => clearInterval(syncInterval);
  }, []);

  const getOrderCounts = () => {
    return {
      pending: orders.filter(o => o.status === "Pending").length,
      processed: orders.filter(o => o.status === "Processed").length,
      dispatched: orders.filter(o => o.status === "Dispatched").length,
      delivered: orders.filter(o => o.status === "Delivered").length,
    };
  };

  const counts = getOrderCounts();

  // Count pending quote requests
  const pendingQuotes = quoteRequests.filter(q => q.status === 'pending').length;

  const handleLogout = async () => {
    try {
      const res = await fetch("/api/admin/logout", { method: "POST" });
      if (res.ok) {
        router.push("/admin/login");
        router.refresh();
        setTimeout(() => { window.location.href = "/admin/login"; }, 100);
      }
    } catch (err) {
      console.error("Logout failed:", err);
    }
  };

  const startEditMode = (item: DBProduct) => {
    setIsEditing(true);
    setProduct({
      id: item._id,
      name: item.name,
      price: item.price.toString(),
      category: item.category,
      chassisNumber: item.chassisNumber || "",
      description: item.description || "",
      quantity: item.quantity || 0,
      supplierAvailable: item.supplierAvailable || false,
      supplierName: item.supplierName || "",
      supplierDeliveryTime: item.supplierDeliveryTime || "10-21 business days",
      supplierShippingCost: item.supplierShippingCost || 0,
      shippingOptions: item.shippingOptions || {
        air: { enabled: true, deliveryTime: "3-7 business days", cost: 0, description: "Express shipping by air freight" },
        sea: { enabled: true, deliveryTime: "20-35 business days", cost: 0, description: "Standard shipping by sea freight" }
      },
      restockDate: item.restockDate ? new Date(item.restockDate).toISOString().split('T')[0] : "",
      lowStockThreshold: item.lowStockThreshold || 5,
      imageFile: null,
      imageFiles: [],
      existingImages: item.images?.map(img => img.url) || [],
      primaryImageIndex: item.images?.findIndex(img => img.isPrimary) || 0,
      variants: item.variants?.map(v => ({
        _id: v._id,
        name: v.name,
        unit: v.unit,
        price: v.price,
        quantity: v.quantity,
        sku: v.sku || "",
        isDefault: v.isDefault || false,
        supplierAvailable: v.supplierAvailable || false,
        supplierName: v.supplierName || ""
      })) || []
    });
    setProductMessage(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const cancelEditMode = () => {
    setIsEditing(false);
    setProduct({ 
      name: "", 
      price: "", 
      category: "", 
      chassisNumber: "",
      description: "",
      quantity: 0,
      supplierAvailable: false,
      supplierName: "",
      supplierDeliveryTime: "10-21 business days",
      supplierShippingCost: 0,
      shippingOptions: {
        air: { enabled: true, deliveryTime: "3-7 business days", cost: 0, description: "Express shipping by air freight" },
        sea: { enabled: true, deliveryTime: "20-35 business days", cost: 0, description: "Standard shipping by sea freight" }
      },
      restockDate: "",
      lowStockThreshold: 5,
      imageFile: null,
      imageFiles: [],
      existingImages: [],
      primaryImageIndex: 0,
      variants: []
    });
    setProductMessage(null);
    const fileInput = document.getElementById("file-upload-input") as HTMLInputElement;
    if (fileInput) fileInput.value = "";
  };

  // Helper function to update shipping options without TypeScript errors
  const updateShippingOption = (type: 'air' | 'sea', field: string, value: any) => {
    setProduct(prev => {
      const currentOptions = prev.shippingOptions || {
        air: { enabled: true, deliveryTime: "3-7 business days", cost: 0, description: "Express shipping by air freight" },
        sea: { enabled: true, deliveryTime: "20-35 business days", cost: 0, description: "Standard shipping by sea freight" }
      };

      const updatedOption = {
        ...currentOptions[type],
        [field]: value
      };

      return {
        ...prev,
        shippingOptions: {
          ...currentOptions,
          [type]: updatedOption
        }
      };
    });
  };

  const toggleShippingOption = (type: 'air' | 'sea') => {
    setProduct(prev => {
      const currentOptions = prev.shippingOptions || {
        air: { enabled: true, deliveryTime: "3-7 business days", cost: 0, description: "Express shipping by air freight" },
        sea: { enabled: true, deliveryTime: "20-35 business days", cost: 0, description: "Standard shipping by sea freight" }
      };

      const currentEnabled = currentOptions[type]?.enabled ?? true;

      return {
        ...prev,
        shippingOptions: {
          ...currentOptions,
          [type]: {
            ...currentOptions[type],
            enabled: !currentEnabled
          }
        }
      };
    });
  };

  // Variant management functions
  const addVariant = () => {
    setProduct(prev => ({
      ...prev,
      variants: [
        ...prev.variants,
        {
          name: "",
          unit: "piece",
          price: 0,
          quantity: 0,
          sku: "",
          isDefault: prev.variants.length === 0,
          supplierAvailable: false,
          supplierName: ""
        }
      ]
    }));
  };

  const removeVariant = (index: number) => {
    setProduct(prev => {
      const newVariants = prev.variants.filter((_, i) => i !== index);
      // If we removed the default variant, set the first one as default
      if (newVariants.length > 0 && !newVariants.some(v => v.isDefault)) {
        newVariants[0].isDefault = true;
      }
      return { ...prev, variants: newVariants };
    });
  };

  const updateVariant = (index: number, field: string, value: any) => {
    setProduct(prev => {
      const newVariants = [...prev.variants];
      
      // If setting isDefault to true, unset all others
      if (field === 'isDefault' && value === true) {
        newVariants.forEach((v, i) => {
          v.isDefault = i === index;
        });
      } else {
        newVariants[index] = { ...newVariants[index], [field]: value };
      }
      
      return { ...prev, variants: newVariants };
    });
  };

  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate: either have an image or variants
    if (!isEditing && !product.imageFile && product.imageFiles.length === 0) {
      setProductMessage({ text: "Please select at least one image file to upload.", isError: true });
      return;
    }

    // Validate variants
    for (const variant of product.variants) {
      if (!variant.name || !variant.price) {
        setProductMessage({ text: "Each variant must have a name and price.", isError: true });
        return;
      }
    }

    setProductLoading(true);
    setProductMessage(null);

    const data = new FormData();
    data.append("name", product.name);
    data.append("price", product.price);
    data.append("category", product.category);
    
    if (product.chassisNumber && product.chassisNumber.trim()) {
      data.append("chassisNumber", product.chassisNumber.trim());
    }
    data.append("description", product.description.trim());
    
    // Inventory fields
    data.append("quantity", product.quantity.toString());
    data.append("supplierAvailable", product.supplierAvailable ? "true" : "false");
    if (product.supplierAvailable) {
      data.append("supplierName", product.supplierName);
      data.append("supplierDeliveryTime", product.supplierDeliveryTime);
      data.append("supplierShippingCost", product.supplierShippingCost.toString());
      
      // Shipping options
      if (product.shippingOptions) {
        data.append("shippingOptions[air][enabled]", product.shippingOptions.air?.enabled ? "true" : "false");
        data.append("shippingOptions[air][deliveryTime]", product.shippingOptions.air?.deliveryTime || "3-7 business days");
        data.append("shippingOptions[air][cost]", (product.shippingOptions.air?.cost || 0).toString());
        data.append("shippingOptions[air][description]", product.shippingOptions.air?.description || "Express shipping by air freight");
        
        data.append("shippingOptions[sea][enabled]", product.shippingOptions.sea?.enabled ? "true" : "false");
        data.append("shippingOptions[sea][deliveryTime]", product.shippingOptions.sea?.deliveryTime || "20-35 business days");
        data.append("shippingOptions[sea][cost]", (product.shippingOptions.sea?.cost || 0).toString());
        data.append("shippingOptions[sea][description]", product.shippingOptions.sea?.description || "Standard shipping by sea freight");
      }
    }
    if (product.restockDate) {
      data.append("restockDate", product.restockDate);
    }
    data.append("lowStockThreshold", product.lowStockThreshold.toString());
    
    // Multiple images
    product.imageFiles.forEach(file => {
      data.append("images", file);
    });
    
    // Existing images (keep these)
    product.existingImages.forEach(url => {
      data.append("existingImages", url);
    });
    
    // Primary image index
    data.append("primaryImageIndex", product.primaryImageIndex.toString());
    
    // Single image (legacy support)
    if (product.imageFile) {
      data.append("image", product.imageFile);
    }
    
    // Variants
    product.variants.forEach((variant, index) => {
      if (variant._id) {
        data.append("variants[id]", variant._id);
      }
      data.append("variants[name]", variant.name);
      data.append("variants[unit]", variant.unit);
      data.append("variants[price]", variant.price.toString());
      data.append("variants[quantity]", variant.quantity.toString());
      data.append("variants[sku]", variant.sku || "");
      data.append("variants[isDefault]", variant.isDefault ? "true" : "false");
    });
    
    if (product.id) data.append("id", product.id);

    try {
      const targetMethod = isEditing ? "PUT" : "POST";
      const res = await fetch("/api/products", { method: targetMethod, body: data });
      const result = await res.json();

      if (res.ok) {
        setProductMessage({ text: isEditing ? "Spare part modified successfully!" : "Spare part cataloged successfully!", isError: false });
        cancelEditMode();
        fetchInventory();
        setSearchQuery("");
      } else {
        setProductMessage({ text: result.message || "Failed to catalog part.", isError: true });
      }
    } catch (err) {
      setProductMessage({ text: "Data sync network error.", isError: true });
    } finally {
      setProductLoading(false);
    }
  };

  const handleProductDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this spare part item permanently?")) return;

    try {
      const res = await fetch(`/api/products?id=${id}`, { method: "DELETE" });
      const result = await res.json();

      if (res.ok) {
        setProductMessage({ text: "Product removed from index.", isError: false });
        fetchInventory();
        if (product.id === id) cancelEditMode();
      } else {
        setProductMessage({ text: result.message || "Failed to delete item.", isError: true });
      }
    } catch (err) {
      setProductMessage({ text: "Network communication error during deletion.", isError: true });
    }
  };

  const updateOrderStatus = async (orderId: string, mongoId: string, newStatus: OrderStatus) => {
    if (updatingOrderId) return;
    
    setUpdatingOrderId(orderId);
    try {
      const res = await fetch("/api/orders", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: mongoId, status: newStatus }),
      });

      if (res.ok) {
        setOrders(prev => prev.map(o => 
          o.id === orderId ? { ...o, status: newStatus } : o
        ));
      } else {
        const errorData = await res.json();
        alert(`Failed to update status: ${errorData.message || "Unknown error"}`);
      }
    } catch (err) {
      console.error("Order update failure:", err);
      alert("Network error while updating order status.");
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const updateQuoteStatus = async (quoteId: string, productId: string, newStatus: string) => {
    try {
      const res = await fetch("/api/products/quote/update", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quoteId, productId, status: newStatus }),
      });

      if (res.ok) {
        fetchQuoteRequests();
        fetchInventory();
      } else {
        alert("Failed to update quote status");
      }
    } catch (error) {
      console.error("Update quote error:", error);
      alert("Network error while updating quote status");
    }
  };

  const getStatusBadgeConfig = (status: OrderStatus) => {
    const configs = {
      Pending: { bg: "bg-orange-500/10", border: "border-orange-500/20", text: "text-orange-400", dot: "bg-orange-500" },
      Processed: { bg: "bg-blue-500/10", border: "border-blue-500/20", text: "text-blue-400", dot: "bg-blue-500" },
      Dispatched: { bg: "bg-purple-500/10", border: "border-purple-500/20", text: "text-purple-400", dot: "bg-purple-500" },
      Delivered: { bg: "bg-green-500/10", border: "border-green-500/20", text: "text-green-400", dot: "bg-green-500" },
    };
    return configs[status];
  };

  const getNextStatus = (currentStatus: OrderStatus): OrderStatus | null => {
    const flow: OrderStatus[] = ["Pending", "Processed", "Dispatched", "Delivered"];
    const currentIndex = flow.indexOf(currentStatus);
    return currentIndex < flow.length - 1 ? flow[currentIndex + 1] : null;
  };

  const getStatusProgress = (status: OrderStatus): number => {
    const flow: OrderStatus[] = ["Pending", "Processed", "Dispatched", "Delivered"];
    const index = flow.indexOf(status);
    return ((index + 1) / flow.length) * 100;
  };

  const getAvailabilityBadge = (item: DBProduct) => {
    const display = item.availabilityDisplay || {
      status: 'Unknown',
      badgeColor: 'gray',
      icon: '❓',
      message: 'Availability unknown'
    };

    const colorMap = {
      green: {
        bg: 'bg-green-500/10',
        border: 'border-green-500/20',
        text: 'text-green-400',
        dot: 'bg-green-500'
      },
      blue: {
        bg: 'bg-blue-500/10',
        border: 'border-blue-500/20',
        text: 'text-blue-400',
        dot: 'bg-blue-500'
      },
      red: {
        bg: 'bg-red-500/10',
        border: 'border-red-500/20',
        text: 'text-red-400',
        dot: 'bg-red-500'
      },
      gray: {
        bg: 'bg-gray-500/10',
        border: 'border-gray-500/20',
        text: 'text-gray-400',
        dot: 'bg-gray-500'
      }
    };

    const colors = colorMap[display.badgeColor as keyof typeof colorMap] || colorMap.gray;

    return (
      <span className={`inline-flex items-center gap-1.5 text-[10px] font-bold ${colors.text} ${colors.bg} ${colors.border} border px-2.5 py-1 rounded-md`}>
        <span className={`w-1.5 h-1.5 rounded-full ${colors.dot} ${display.badgeColor === 'green' ? 'animate-pulse' : ''}`}></span>
        {display.icon} {display.status}
        {item.isLowStock && (
          <span className="text-[8px] text-yellow-400 ml-1">⚠️ Low Stock</span>
        )}
      </span>
    );
  };

  // Helper function to render shipping options safely
  const renderShippingOptions = (item: DBProduct) => {
    if (!item.availabilityDisplay?.shippingOptions || item.availabilityDisplay.shippingOptions.length === 0) {
      return null;
    }

    return (
      <div className="text-[8px] text-gray-500">
        {item.availabilityDisplay.shippingOptions.map((opt, idx) => {
          const total = item.availabilityDisplay?.shippingOptions?.length || 0;
          return (
            <span key={idx}>
              {opt.method === 'air' ? '✈️' : '🚢'} {opt.deliveryTime}
              {idx < total - 1 ? ' | ' : ''}
            </span>
          );
        })}
      </div>
    );
  };

  return (
    <main className="min-h-screen bg-[#0b0f14] text-white flex flex-col md:flex-row antialiased font-sans">
      
      {/* MOBILE HEADER RESPONSIVE TOGGLE */}
      <header className="w-full bg-[#111827] border-b border-white/10 p-4 flex items-center justify-between md:hidden shrink-0 z-50 sticky top-0">
        <div>
          <span className="text-lg font-black text-orange-500 tracking-wider">AUTOGENIUS</span>
          <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest block">Admin Terminal</span>
        </div>
        <button 
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} 
          className="p-2 bg-white/5 border border-white/10 rounded-xl text-gray-400 focus:text-white transition"
          aria-label="Toggle navigation menu"
        >
          {isMobileMenuOpen ? (
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
            </svg>
          )}
        </button>
      </header>

      {/* SIDEBAR NAVIGATION HUB */}
      <aside className={`w-full md:w-64 bg-[#111827] border-r border-white/10 flex flex-col justify-between shrink-0 
        ${isMobileMenuOpen ? "fixed top-[61px] inset-x-0 bottom-0 z-40 block bg-[#111827]" : "hidden md:flex"} 
        transition-all duration-300 md:sticky md:top-0 md:h-screen`}
      >
        <div className="flex flex-col h-full justify-between">
          <div>
            <div className="p-6 border-b border-white/10 hidden md:block">
              <span className="text-xl font-black text-orange-500 tracking-wider block">AUTOGENIUS</span>
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Admin Terminal</span>
            </div>
            
            <nav className="p-4 space-y-2">
              <button 
                onClick={() => { setActiveTab("products"); setIsMobileMenuOpen(false); }} 
                className={`w-full text-left p-3.5 rounded-xl font-semibold text-sm transition flex items-center gap-3 cursor-pointer ${activeTab === "products" ? "bg-orange-500 text-white shadow-lg shadow-orange-500/10" : "text-gray-400 hover:bg-white/5"}`}
              >
                <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.325.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 0 1 1.37.49l1.296 2.247a1.125 1.125 0 0 1-.26 1.43l-1.003.777c-.293.228-.425.621-.347.983.008.037.017.075.023.113.03.177.03.358 0 .535-.006.038-.015.076-.023.113-.078.362.054.755.347.983l1.003.777a1.125 1.125 0 0 1 .26 1.43l-1.296 2.247a1.125 1.125 0 0 1-1.37.49l-1.216-.456a1.125 1.125 0 0 0-1.076.124a6.47 6.47 0 0 1-.22.128c-.331.183-.581.495-.644.869l-.213 1.281c-.09.543-.56.94-1.11.94h-2.594c-.55 0-1.019-.398-1.11-.94l-.213-1.281a1.125 1.125 0 0 0-.646-.87a6.52 6.52 0 0 1-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 0 1-1.369-.49l-1.297-2.247a1.125 1.125 0 0 1 .26-1.43l1.004-.777c.292-.228.424-.621.346-.983a6.525 6.525 0 0 1-.022-.113a5.27 5.27 0 0 1 0-.535c.007-.038.016-.076.022-.113.078-.362-.054-.755-.346-.983L4.316 9.74a1.125 1.125 0 0 1-.26-1.43L5.353 6.06a1.125 1.125 0 0 1 1.369-.49l1.217.456c.356.133.751.072 1.076-.124.072-.044.146-.086.22-.128c.332-.183.582-.495.646-.869L9.593 3.94Z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                </svg>
                <span>Spare Parts Hub</span>
              </button>
              
              <button 
                onClick={() => { setActiveTab("orders"); setIsMobileMenuOpen(false); }} 
                className={`w-full text-left p-3.5 rounded-xl font-semibold text-sm transition flex items-center justify-between cursor-pointer ${activeTab === "orders" ? "bg-orange-500 text-white shadow-lg shadow-orange-500/10" : "text-gray-400 hover:bg-white/5"}`}
              >
                <span className="flex items-center gap-3">
                  <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082a23.848 23.848 0 0 0 5.454-1.31A8.967 8.967 0 0 1 18 9.75V9A6 6 0 0 0 6 9v.75a8.967 8.967 0 0 1-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 0 1-5.714 0m5.714 0a3 3 0 1 1-5.714 0" />
                  </svg>
                  <span>Live Orders</span>
                  {counts.pending > 0 && <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse inline-block" />}
                </span>
                {counts.pending > 0 && <span className="bg-red-500 text-white text-xs px-2.5 py-0.5 rounded-full font-bold">{counts.pending}</span>}
              </button>

              <button 
                onClick={() => { setActiveTab("quotes"); setIsMobileMenuOpen(false); }} 
                className={`w-full text-left p-3.5 rounded-xl font-semibold text-sm transition flex items-center justify-between cursor-pointer ${activeTab === "quotes" ? "bg-orange-500 text-white shadow-lg shadow-orange-500/10" : "text-gray-400 hover:bg-white/5"}`}
              >
                <span className="flex items-center gap-3">
                  <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.25 18.75 5.972 5.972 0 013 16.305A9.764 9.764 0 012.25 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z" />
                  </svg>
                  <span>Quote Requests</span>
                  {pendingQuotes > 0 && <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse inline-block" />}
                </span>
                {pendingQuotes > 0 && <span className="bg-blue-500 text-white text-xs px-2.5 py-0.5 rounded-full font-bold">{pendingQuotes}</span>}
              </button>
              <Link href="/admin/cars" className="w-full text-left p-3.5 rounded-xl border border-orange-500/20 bg-orange-500/10 font-semibold text-sm transition flex items-center gap-3 text-orange-300 hover:bg-orange-500/20">
                <span>Manage Cars — Customer Inventory</span>
              </Link>
            </nav>
          </div>
          
          <div className="p-4 border-t border-white/10 space-y-3 bg-[#111827]">
            <Link href="/shop" className="text-center text-xs text-gray-300 hover:text-white transition py-2.5 bg-white/5 hover:bg-white/10 border border-white/5 rounded-xl font-bold flex items-center justify-center gap-2 w-full">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
              </svg>
              Open Storefront
            </Link>
            <button onClick={handleLogout} className="w-full bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500 hover:text-white text-xs font-bold py-2.5 rounded-xl transition cursor-pointer flex items-center justify-center gap-2">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0 0 13.5 3h-6a2.25 2.25 0 0 0-2.25 2.25v13.5A2.25 2.25 0 0 0 7.5 21h6a2.25 2.25 0 0 0 2.25-2.25V15m3 0 3-3m0 0-3-3m3 3H9" />
              </svg>
              Disconnect Terminal
            </button>
          </div>
        </div>
      </aside>

      {/* WORKSPACE AREA */}
      <section className="flex-1 p-4 sm:p-6 md:p-10 max-w-5xl mx-auto w-full overflow-hidden">
        
        {/* ==================== MODULE 1: INVENTORY MANAGEMENT ==================== */}
        {activeTab === "products" && (
          <div className="space-y-6 sm:space-y-10">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-white/5 pb-4 sm:pb-6">
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">{isEditing ? "Modify Catalog Item" : "Catalog Spare Parts"}</h1>
                <p className="text-gray-400 text-xs sm:text-sm mt-1">Manage, update, and deploy components directly into the storefront database index.</p>
              </div>
              {isEditing && (
                <button onClick={cancelEditMode} className="bg-white/5 border border-white/10 hover:bg-white/10 px-4 py-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 self-start sm:self-center">
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                  </svg>
                  Cancel Edit
                </button>
              )}
            </div>

            {productMessage && (
              <div className={`p-4 rounded-xl text-sm font-semibold border ${productMessage.isError ? "bg-red-500/10 border-red-500/30 text-red-400" : "bg-green-500/10 border-green-500/30 text-green-400"}`}>
                {productMessage.text}
              </div>
            )}

            {/* PRODUCT INPUT FORM */}
            <form onSubmit={handleProductSubmit} className="bg-[#111827] border border-orange-500/10 rounded-2xl p-5 sm:p-8 space-y-5 shadow-xl relative">
              {isEditing && <div className="absolute top-0 left-0 right-0 h-1 bg-orange-500 rounded-t-2xl" />}
              
              <div>
                <label className="block text-xs font-bold uppercase text-gray-400 tracking-wider mb-2">Part Name / Model</label>
                <input 
                  type="text" 
                  required 
                  placeholder="e.g., Toyota Hilux Brake Pads (Front)" 
                  value={product.name} 
                  onChange={e => setProduct(prev => ({ ...prev, name: e.target.value }))} 
                  className="w-full bg-[#1a1f2e] border border-white/10 rounded-xl p-3 outline-none text-sm font-bold text-white placeholder-gray-500 focus:border-orange-500 transition" 
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-gray-400 tracking-wider mb-2">
                  Chassis Number <span className="text-gray-500 text-[10px]">(Optional)</span>
                </label>
                <input 
                  type="text" 
                  placeholder="e.g., JTEBU17F780123456 (optional)" 
                  value={product.chassisNumber} 
                  onChange={e => setProduct(prev => ({ ...prev, chassisNumber: e.target.value }))} 
                  className="w-full bg-[#1a1f2e] border border-white/10 rounded-xl p-3 outline-none text-sm font-bold text-white placeholder-gray-500 focus:border-orange-500 transition font-mono" 
                />
                <p className="text-[10px] text-gray-500 mt-1">Optional unique identifier for customer searches</p>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-gray-400 tracking-wider mb-2">Product Description</label>
                <textarea 
                  placeholder="e.g., High-quality ceramic brake pads with excellent stopping power" 
                  value={product.description} 
                  onChange={e => setProduct(prev => ({ ...prev, description: e.target.value }))} 
                  className="w-full bg-[#1a1f2e] border border-white/10 rounded-xl p-3 outline-none text-sm font-bold text-white placeholder-gray-500 focus:border-orange-500 transition min-h-[80px] resize-y" 
                />
              </div>

              {/* MULTIPLE IMAGES SECTION */}
              <div className="border border-white/10 rounded-xl p-4 space-y-4">
                <h3 className="text-xs font-bold uppercase text-gray-400 tracking-wider flex items-center gap-2">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
                  </svg>
                  Product Images
                </h3>
                <div className="grid grid-cols-1 gap-3">
                  <div>
                    <label className="block text-xs font-bold uppercase text-gray-400 tracking-wider mb-2">
                      Upload Multiple Images
                    </label>
                    <input 
                      type="file" 
                      multiple
                      accept="image/*" 
                      onChange={e => {
                        const files = Array.from(e.target.files || []);
                        setProduct(prev => ({ ...prev, imageFiles: [...prev.imageFiles, ...files] }));
                      }} 
                      className="w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-orange-500/10 file:text-orange-400 hover:file:bg-orange-500 hover:file:text-white p-2 border border-dashed border-white/10 rounded-xl bg-[#0b0f14] cursor-pointer transition" 
                    />
                    <p className="text-[10px] text-gray-500 mt-1">Select multiple images at once (JPG, PNG, WebP)</p>
                  </div>
                  
                  {/* Display uploaded images */}
                  {product.imageFiles.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {product.imageFiles.map((file, idx) => (
                        <div key={idx} className="relative w-16 h-16 rounded-lg border border-white/10 overflow-hidden group">
                          <img src={URL.createObjectURL(file)} alt={`Upload ${idx}`} className="w-full h-full object-cover" />
                          <button
                            type="button"
                            onClick={() => {
                              setProduct(prev => ({
                                ...prev,
                                imageFiles: prev.imageFiles.filter((_, i) => i !== idx)
                              }));
                            }}
                            className="absolute top-0 right-0 bg-red-500/80 text-white text-xs p-0.5 rounded-bl hover:bg-red-600"
                          >
                            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                          </button>
                          {idx === product.primaryImageIndex && (
                            <span className="absolute bottom-0 left-0 right-0 bg-orange-500/80 text-[8px] text-white text-center font-bold">PRIMARY</span>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                  
                  {/* Existing images (when editing) */}
                  {isEditing && product.existingImages.length > 0 && (
                    <div className="border-t border-white/10 pt-3">
                      <label className="block text-xs font-bold uppercase text-gray-400 tracking-wider mb-2">
                        Existing Images
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {product.existingImages.map((url, idx) => (
                          <div key={idx} className="relative w-16 h-16 rounded-lg border border-white/10 overflow-hidden group">
                            <img src={url} alt={`Existing ${idx}`} className="w-full h-full object-cover" />
                            <button
                              type="button"
                              onClick={() => {
                                setProduct(prev => ({
                                  ...prev,
                                  existingImages: prev.existingImages.filter((_, i) => i !== idx)
                                }));
                              }}
                              className="absolute top-0 right-0 bg-red-500/80 text-white text-xs p-0.5 rounded-bl hover:bg-red-600"
                            >
                              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                              </svg>
                            </button>
                            {idx === product.primaryImageIndex && (
                              <span className="absolute bottom-0 left-0 right-0 bg-orange-500/80 text-[8px] text-white text-center font-bold">PRIMARY</span>
                            )}
                          </div>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const totalImages = product.existingImages.length + product.imageFiles.length;
                          const newIndex = Math.min(product.primaryImageIndex + 1, totalImages - 1);
                          setProduct(prev => ({ ...prev, primaryImageIndex: newIndex }));
                        }}
                        className="mt-2 text-xs text-orange-400 hover:text-orange-300 transition"
                      >
                        Set Primary Image
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* VARIANTS SECTION (UNITS OF MEASURE WITH PRICES) */}
              <div className="border border-white/10 rounded-xl p-4 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase text-gray-400 tracking-wider flex items-center gap-2">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m-3-9h.01M15 15h.01M3 12a9 9 0 1118 0 9 9 0 01-18 0z" />
                    </svg>
                    Product Variants (Units of Measure)
                  </h3>
                  <button
                    type="button"
                    onClick={addVariant}
                    className="text-xs font-bold bg-orange-500/10 border border-orange-500/20 text-orange-400 hover:bg-orange-500 hover:text-white px-3 py-1.5 rounded-xl transition"
                  >
                    + Add Variant
                  </button>
                </div>
                <p className="text-[10px] text-gray-500">Different units (kg, piece, set, etc.) with individual prices and stock</p>
                
                {product.variants.map((variant, index) => (
                  <div key={index} className="border border-white/10 rounded-xl p-3 space-y-3 bg-[#0b0f14] relative">
                    <div className="flex items-start justify-between">
                      <span className="text-[10px] text-gray-500 font-mono">Variant #{index + 1}</span>
                      <div className="flex gap-2">
                        <label className="text-[10px] font-bold text-gray-400 flex items-center gap-1">
                          <input
                            type="checkbox"
                            checked={variant.isDefault || false}
                            onChange={(e) => updateVariant(index, 'isDefault', e.target.checked)}
                            className="accent-orange-500"
                          />
                          Default
                        </label>
                        <button
                          type="button"
                          onClick={() => removeVariant(index)}
                          className="text-red-400 hover:text-red-300 text-xs"
                        >
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] uppercase text-gray-400 tracking-wider mb-1">Variant Name</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g., Small Pack"
                          value={variant.name}
                          onChange={(e) => updateVariant(index, 'name', e.target.value)}
                          className="w-full bg-[#1a1f2e] border border-white/10 rounded-xl p-2 outline-none text-sm text-white focus:border-orange-500 transition"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] uppercase text-gray-400 tracking-wider mb-1">Unit</label>
                        <select
                          value={variant.unit}
                          onChange={(e) => updateVariant(index, 'unit', e.target.value)}
                          className="w-full bg-[#1a1f2e] border border-white/10 rounded-xl p-2 outline-none text-sm text-white focus:border-orange-500 transition appearance-none cursor-pointer"
                        >
                          <option value="piece">Piece</option>
                          <option value="kg">Kilogram (kg)</option>
                          <option value="g">Gram (g)</option>
                          <option value="lb">Pound (lb)</option>
                          <option value="oz">Ounce (oz)</option>
                          <option value="m">Meter (m)</option>
                          <option value="cm">Centimeter (cm)</option>
                          <option value="mm">Millimeter (mm)</option>
                          <option value="liter">Liter (L)</option>
                          <option value="ml">Milliliter (ml)</option>
                          <option value="each">Each</option>
                          <option value="pair">Pair</option>
                          <option value="set">Set</option>
                          <option value="dozen">Dozen</option>
                          <option value="box">Box</option>
                          <option value="pack">Pack</option>
                          <option value="custom">Custom</option>
                        </select>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] uppercase text-gray-400 tracking-wider mb-1">Price (Ksh)</label>
                        <input
                          type="number"
                          required
                          min="0"
                          placeholder="0"
                          value={variant.price}
                          onChange={(e) => updateVariant(index, 'price', parseFloat(e.target.value) || 0)}
                          className="w-full bg-[#1a1f2e] border border-white/10 rounded-xl p-2 outline-none text-sm text-white focus:border-orange-500 transition"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] uppercase text-gray-400 tracking-wider mb-1">Stock Quantity</label>
                        <input
                          type="number"
                          min="0"
                          placeholder="0"
                          value={variant.quantity}
                          onChange={(e) => updateVariant(index, 'quantity', parseInt(e.target.value) || 0)}
                          className="w-full bg-[#1a1f2e] border border-white/10 rounded-xl p-2 outline-none text-sm text-white focus:border-orange-500 transition"
                        />
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] uppercase text-gray-400 tracking-wider mb-1">SKU (Optional)</label>
                        <input
                          type="text"
                          placeholder="e.g., BRAKE-PAD-001"
                          value={variant.sku || ""}
                          onChange={(e) => updateVariant(index, 'sku', e.target.value)}
                          className="w-full bg-[#1a1f2e] border border-white/10 rounded-xl p-2 outline-none text-sm text-white focus:border-orange-500 transition"
                        />
                      </div>
                      <div className="flex items-center gap-2 pt-2">
                        <label className="text-[10px] font-bold uppercase text-gray-400 tracking-wider">
                          Supplier Available
                        </label>
                        <button
                          type="button"
                          onClick={() => updateVariant(index, 'supplierAvailable', !variant.supplierAvailable)}
                          className={`relative w-8 h-4 rounded-full transition ${variant.supplierAvailable ? 'bg-blue-500' : 'bg-white/20'}`}
                        >
                          <div className={`absolute top-0.5 w-3 h-3 rounded-full bg-white transition ${variant.supplierAvailable ? 'right-0.5' : 'left-0.5'}`} />
                        </button>
                      </div>
                    </div>
                    
                    {variant.supplierAvailable && (
                      <div>
                        <label className="block text-[10px] uppercase text-gray-400 tracking-wider mb-1">Supplier Name</label>
                        <input
                          type="text"
                          placeholder="e.g., AutoParts Japan"
                          value={variant.supplierName || ""}
                          onChange={(e) => updateVariant(index, 'supplierName', e.target.value)}
                          className="w-full bg-[#1a1f2e] border border-white/10 rounded-xl p-2 outline-none text-sm text-white focus:border-orange-500 transition"
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* INVENTORY MANAGEMENT SECTION */}
              <div className="border border-white/10 rounded-xl p-4 space-y-4">
                <h3 className="text-xs font-bold uppercase text-gray-400 tracking-wider flex items-center gap-2">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5M12 3.75v6.75m0 0l-3-3m3 3l3-3" />
                  </svg>
                  Inventory Management
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase text-gray-400 tracking-wider mb-2">
                      Stock Quantity {product.variants.length > 0 && "(Global)"}
                    </label>
                    <input
                      type="number"
                      min="0"
                      required
                      placeholder="0"
                      value={product.quantity}
                      onChange={e => setProduct(prev => ({ ...prev, quantity: parseInt(e.target.value) || 0 }))}
                      className="w-full bg-[#1a1f2e] border border-white/10 rounded-xl p-3 outline-none text-sm font-bold text-white focus:border-orange-500 transition"
                    />
                    <p className="text-[10px] text-gray-500 mt-1">
                      {product.variants.length > 0 ? "Global stock (will be overridden by variants)" : "Current quantity in local inventory"}
                    </p>
                  </div>
                  
                  <div>
                    <label className="block text-xs font-bold uppercase text-gray-400 tracking-wider mb-2">
                      Low Stock Threshold
                    </label>
                    <input
                      type="number"
                      min="0"
                      placeholder="5"
                      value={product.lowStockThreshold}
                      onChange={e => setProduct(prev => ({ ...prev, lowStockThreshold: parseInt(e.target.value) || 5 }))}
                      className="w-full bg-[#1a1f2e] border border-white/10 rounded-xl p-3 outline-none text-sm font-bold text-white focus:border-orange-500 transition"
                    />
                    <p className="text-[10px] text-gray-500 mt-1">Alert when stock falls below this number</p>
                  </div>
                </div>

                <div className="flex items-center gap-4 pt-2">
                  <label className="text-xs font-bold uppercase text-gray-400 tracking-wider">
                    Available from Supplier
                  </label>
                  <button
                    type="button"
                    onClick={() => setProduct(prev => ({ ...prev, supplierAvailable: !prev.supplierAvailable }))}
                    className={`relative w-12 h-6 rounded-full transition ${product.supplierAvailable ? 'bg-blue-500' : 'bg-white/20'}`}
                  >
                    <div className={`absolute top-0.5 w-5 h-5 rounded-full bg-white transition ${product.supplierAvailable ? 'right-0.5' : 'left-0.5'}`} />
                  </button>
                  <span className="text-xs text-gray-400">
                    {product.supplierAvailable ? 'Yes' : 'No'}
                  </span>
                </div>

                {/* Supplier Details - Show when supplierAvailable is true */}
                {product.supplierAvailable && (
                  <div className="border border-blue-500/20 bg-blue-500/5 rounded-xl p-4 space-y-3">
                    <h4 className="text-xs font-bold text-blue-400 uppercase tracking-wider">
                      International Supplier Details
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-[10px] uppercase text-gray-400 tracking-wider mb-1">
                          Supplier Name
                        </label>
                        <input
                          type="text"
                          placeholder="e.g., AutoParts Japan"
                          value={product.supplierName}
                          onChange={e => setProduct(prev => ({ ...prev, supplierName: e.target.value }))}
                          className="w-full bg-[#0b0f14] border border-white/10 rounded-xl p-2 outline-none text-sm text-white focus:border-orange-500 transition"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] uppercase text-gray-400 tracking-wider mb-1">
                          Delivery Time
                        </label>
                        <input
                          type="text"
                          placeholder="e.g., 10-21 business days"
                          value={product.supplierDeliveryTime}
                          onChange={e => setProduct(prev => ({ ...prev, supplierDeliveryTime: e.target.value }))}
                          className="w-full bg-[#0b0f14] border border-white/10 rounded-xl p-2 outline-none text-sm text-white focus:border-orange-500 transition"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] uppercase text-gray-400 tracking-wider mb-1">
                          Shipping Cost (Ksh)
                        </label>
                        <input
                          type="number"
                          min="0"
                          placeholder="0"
                          value={product.supplierShippingCost}
                          onChange={e => setProduct(prev => ({ ...prev, supplierShippingCost: parseFloat(e.target.value) || 0 }))}
                          className="w-full bg-[#0b0f14] border border-white/10 rounded-xl p-2 outline-none text-sm text-white focus:border-orange-500 transition"
                        />
                      </div>
                    </div>

                    {/* SHIPPING OPTIONS - Air and Sea Freight */}
                    <div className="border-t border-blue-500/20 pt-3 mt-2">
                      <h5 className="text-[10px] font-bold text-blue-400 uppercase tracking-wider mb-2">Shipping Options</h5>
                      
                      {/* Air Freight */}
                      <div className="border border-white/10 rounded-xl p-3 mb-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="text-lg">✈️</span>
                            <span className="text-xs font-bold text-white">Air Freight</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => toggleShippingOption('air')}
                            className={`relative w-10 h-5 rounded-full transition ${product.shippingOptions?.air?.enabled !== false ? 'bg-blue-500' : 'bg-white/20'}`}
                          >
                            <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition ${product.shippingOptions?.air?.enabled !== false ? 'right-0.5' : 'left-0.5'}`} />
                          </button>
                        </div>
                        {product.shippingOptions?.air?.enabled !== false && (
                          <div className="grid grid-cols-2 gap-2 mt-2">
                            <div>
                              <label className="block text-[8px] uppercase text-gray-400 tracking-wider mb-1">Delivery Time</label>
                              <input
                                type="text"
                                placeholder="3-7 business days"
                                value={product.shippingOptions?.air?.deliveryTime || "3-7 business days"}
                                onChange={e => updateShippingOption('air', 'deliveryTime', e.target.value)}
                                className="w-full bg-[#0b0f14] border border-white/10 rounded-xl p-2 outline-none text-xs text-white focus:border-orange-500 transition"
                              />
                            </div>
                            <div>
                              <label className="block text-[8px] uppercase text-gray-400 tracking-wider mb-1">Cost (Ksh)</label>
                              <input
                                type="number"
                                min="0"
                                placeholder="0"
                                value={product.shippingOptions?.air?.cost || 0}
                                onChange={e => updateShippingOption('air', 'cost', parseFloat(e.target.value) || 0)}
                                className="w-full bg-[#0b0f14] border border-white/10 rounded-xl p-2 outline-none text-xs text-white focus:border-orange-500 transition"
                              />
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Sea Freight */}
                      <div className="border border-white/10 rounded-xl p-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="text-lg">🚢</span>
                            <span className="text-xs font-bold text-white">Sea Freight</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => toggleShippingOption('sea')}
                            className={`relative w-10 h-5 rounded-full transition ${product.shippingOptions?.sea?.enabled !== false ? 'bg-blue-500' : 'bg-white/20'}`}
                          >
                            <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition ${product.shippingOptions?.sea?.enabled !== false ? 'right-0.5' : 'left-0.5'}`} />
                          </button>
                        </div>
                        {product.shippingOptions?.sea?.enabled !== false && (
                          <div className="grid grid-cols-2 gap-2 mt-2">
                            <div>
                              <label className="block text-[8px] uppercase text-gray-400 tracking-wider mb-1">Delivery Time</label>
                              <input
                                type="text"
                                placeholder="20-35 business days"
                                value={product.shippingOptions?.sea?.deliveryTime || "20-35 business days"}
                                onChange={e => updateShippingOption('sea', 'deliveryTime', e.target.value)}
                                className="w-full bg-[#0b0f14] border border-white/10 rounded-xl p-2 outline-none text-xs text-white focus:border-orange-500 transition"
                              />
                            </div>
                            <div>
                              <label className="block text-[8px] uppercase text-gray-400 tracking-wider mb-1">Cost (Ksh)</label>
                              <input
                                type="number"
                                min="0"
                                placeholder="0"
                                value={product.shippingOptions?.sea?.cost || 0}
                                onChange={e => updateShippingOption('sea', 'cost', parseFloat(e.target.value) || 0)}
                                className="w-full bg-[#0b0f14] border border-white/10 rounded-xl p-2 outline-none text-xs text-white focus:border-orange-500 transition"
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Restock Date - Show when out of stock and no supplier */}
                {product.quantity === 0 && !product.supplierAvailable && (
                  <div>
                    <label className="block text-xs font-bold uppercase text-gray-400 tracking-wider mb-2">
                      Expected Restock Date
                    </label>
                    <input
                      type="date"
                      value={product.restockDate}
                      onChange={e => setProduct(prev => ({ ...prev, restockDate: e.target.value }))}
                      className="w-full bg-[#1a1f2e] border border-white/10 rounded-xl p-3 outline-none text-sm text-white focus:border-orange-500 transition"
                    />
                    <p className="text-[10px] text-gray-500 mt-1">When will this product be available again?</p>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-gray-400 tracking-wider mb-2">Retail Price (Ksh)</label>
                  <input 
                    type="number" 
                    required 
                    placeholder="4500" 
                    value={product.price} 
                    onChange={e => setProduct(prev => ({ ...prev, price: e.target.value }))} 
                    className="w-full bg-[#1a1f2e] border border-white/10 rounded-xl p-3 outline-none text-sm font-bold text-white placeholder-gray-500 focus:border-orange-500 transition" 
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-gray-400 tracking-wider mb-2">Category Assignment</label>
                  <select
                    required
                    value={product.category}
                    onChange={e => setProduct(prev => ({ ...prev, category: e.target.value }))}
                    className="w-full bg-[#1a1f2e] border border-white/10 rounded-xl p-3 outline-none text-sm font-bold text-white placeholder-gray-500 focus:border-orange-500 transition appearance-none cursor-pointer"
                  >
                    <option value="" className="text-gray-400">Select a category...</option>
                    <option value="Brakes" className="text-white">Brakes</option>
                    <option value="Suspension & Frame" className="text-white">Suspension & Frame</option>
                    <option value="Bearings & Seals" className="text-white">Bearings & Seals</option>
                    <option value="Chassis & Others" className="text-white">Chassis & Others</option>
                    <option value="Engine Component" className="text-white">Engine Component</option>
                    <option value="Filters" className="text-white">Filters</option>
                    <option value="Lubricants" className="text-white">Lubricants</option>
                    <option value="Steering System" className="text-white">Steering System</option>
                    <option value="Transmission & Wheels" className="text-white">Transmission & Wheels</option>
                    <option value="Body & Electrical" className="text-white">Body & Electrical</option>
                  </select>
                </div>
              </div>

              <button type="submit" disabled={productLoading} className="w-full bg-orange-500 hover:bg-orange-400 text-white font-extrabold py-3.5 rounded-xl text-sm transition disabled:opacity-50 shadow-lg cursor-pointer">
                {productLoading ? "Syncing Operations..." : isEditing ? "Save Configuration Changes" : "Publish to Storefront"}
              </button>
            </form>

            {/* LIVE INVENTORY DATA CONTENT DISPLAY */}
            <div className="space-y-4 pt-2">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div className="flex items-center gap-2">
                  <h2 className="text-xl font-extrabold tracking-tight text-white">Active Inventory Catalog ({filteredProducts.length})</h2>
                  {searchQuery && (
                    <span className="text-xs text-gray-400 bg-white/5 px-2 py-0.5 rounded-full">
                      {filteredProducts.length} of {dbProducts.length}
                    </span>
                  )}
                </div>
                
                {/* Search Bar - Admin can search their added products */}
                <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
                  <div className="relative flex-1 sm:min-w-[200px]">
                    <input
                      type="text"
                      placeholder="Search products..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full bg-[#1a1f2e] border border-white/10 rounded-xl px-4 py-2 pl-9 outline-none text-sm text-white placeholder-gray-500 focus:border-orange-500 transition"
                    />
                    <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
                    </svg>
                    {searchQuery && (
                      <button
                        onClick={() => setSearchQuery("")}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white transition"
                      >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                        </svg>
                      </button>
                    )}
                  </div>
                  
                  {/* Search Filter Dropdown */}
                  <select
                    value={searchFilter}
                    onChange={(e) => setSearchFilter(e.target.value as any)}
                    className="bg-[#1a1f2e] border border-white/10 rounded-xl px-3 py-2 outline-none text-sm text-white focus:border-orange-500 transition appearance-none cursor-pointer"
                  >
                    <option value="all">All Fields</option>
                    <option value="name">Part Name</option>
                    <option value="chassis">Chassis Number</option>
                    <option value="category">Category</option>
                  </select>
                </div>
              </div>
              
              {/* DESKTOP VIEW MAPPED TO TABLE */}
              <div className="hidden sm:block bg-[#111827] border border-white/10 rounded-2xl overflow-hidden shadow-2xl">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-white/10 bg-white/5 text-gray-400 text-xs font-bold uppercase tracking-wider">
                        <th className="p-4">Asset Image</th>
                        <th className="p-4">Part Details</th>
                        <th className="p-4">Chassis</th>
                        <th className="p-4">Availability</th>
                        <th className="p-4">Stock</th>
                        <th className="p-4">Category</th>
                        <th className="p-4">Price</th>
                        <th className="p-4 text-right">Actions Matrix</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5 font-medium">
                      {filteredProducts.length > 0 ? (
                        filteredProducts.map(item => (
                          <tr key={item._id} className="hover:bg-white/5 transition group">
                            <td className="p-4 w-20">
                              {item.images && item.images.length > 0 ? (
                                <div className="flex -space-x-2">
                                  {item.images.slice(0, 3).map((img, idx) => (
                                    <img 
                                      key={idx} 
                                      src={img.url} 
                                      alt={item.name} 
                                      className={`w-10 h-10 object-cover rounded-lg border-2 border-[#0b0f14] ${idx === 0 ? 'ring-2 ring-orange-500/50' : ''}`}
                                      onError={e => { (e.currentTarget as HTMLImageElement).src = "https://images.unsplash.com/photo-1486006920555-c77dce18193b?auto=format&fit=crop&w=100&q=80"; }} 
                                    />
                                  ))}
                                  {item.images.length > 3 && (
                                    <span className="w-10 h-10 rounded-lg bg-[#1a1f2e] border-2 border-[#0b0f14] flex items-center justify-center text-[8px] font-bold text-gray-400">
                                      +{item.images.length - 3}
                                    </span>
                                  )}
                                </div>
                              ) : (
                                <img src={item.imageUrl} alt={item.name} className="w-12 h-12 object-cover rounded-lg border border-white/10 bg-[#0b0f14]" onError={e => { (e.currentTarget as HTMLImageElement).src = "https://images.unsplash.com/photo-1486006920555-c77dce18193b?auto=format&fit=crop&w=100&q=80"; }} />
                              )}
                            </td>
                            <td className="p-4">
                              <div className="font-bold text-white text-sm">{item.name}</div>
                              {item.variants && item.variants.length > 0 && (
                                <div className="text-[9px] text-blue-400 mt-0.5">
                                  {item.variants.length} variant{item.variants.length > 1 ? 's' : ''}
                                </div>
                              )}
                              {item.description && (
                                <div className="text-gray-400 text-xs mt-0.5 line-clamp-1">{item.description}</div>
                              )}
                              {item.quoteRequests && item.quoteRequests.length > 0 && (
                                <div className="text-[9px] text-blue-400 mt-1">
                                  📩 {item.quoteRequests.filter(q => q.status === 'pending').length} pending quote requests
                                </div>
                              )}
                            </td>
                            <td className="p-4">
                              {item.chassisNumber ? (
                                <span className="text-xs font-mono bg-orange-500/10 text-orange-400 border border-orange-500/20 px-2 py-1 rounded-md font-bold">
                                  {item.chassisNumber}
                                </span>
                              ) : (
                                <span className="text-xs text-gray-500 italic">—</span>
                              )}
                            </td>
                            <td className="p-4">
                              <div className="flex flex-col gap-1">
                                {getAvailabilityBadge(item)}
                                {item.availabilityDisplay?.message && (
                                  <span className="text-[9px] text-gray-500">{item.availabilityDisplay.message}</span>
                                )}
                                {renderShippingOptions(item)}
                              </div>
                            </td>
                            <td className="p-4">
                              <div className="flex flex-col">
                                <span className={`font-bold ${item.quantity === 0 ? 'text-red-400' : item.quantity <= (item.lowStockThreshold || 5) ? 'text-yellow-400' : 'text-green-400'}`}>
                                  {item.quantity}
                                </span>
                                {item.supplierAvailable && (
                                  <span className="text-[9px] text-blue-400">+ Supplier</span>
                                )}
                              </div>
                            </td>
                            <td className="p-4"><span className="text-xs bg-white/5 text-orange-400 border border-white/10 px-2.5 py-0.5 rounded-md font-bold">{item.category}</span></td>
                            <td className="p-4 font-black text-white">Ksh {item.price.toLocaleString()}</td>
                            <td className="p-4 text-right space-x-2 whitespace-nowrap">
                              <button onClick={() => startEditMode(item)} className="text-xs font-bold px-3 py-1.5 rounded-lg border border-orange-500/20 bg-orange-500/10 text-orange-400 hover:bg-orange-500 hover:text-white transition cursor-pointer inline-flex items-center gap-1">
                                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L6.832 19.82a4.5 4.5 0 0 1-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 0 1 1.13-1.897L16.863 4.487Zm0 0L19.5 7.125" />
                                </svg>
                                Edit
                              </button>
                              <button onClick={() => handleProductDelete(item._id)} className="text-xs font-bold px-3 py-1.5 rounded-lg border border-red-500/20 bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white transition cursor-pointer inline-flex items-center gap-1">
                                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                                </svg>
                                Delete
                              </button>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={8} className="p-8 text-center text-gray-400">
                            {searchQuery ? `No products match "${searchQuery}"` : "No registered physical components sitting inside the live MongoDB database cluster."}
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* MOBILE VIEW GRID RESPONSIVE CARDS */}
              <div className="grid grid-cols-1 gap-4 sm:hidden">
                {filteredProducts.length > 0 ? (
                  filteredProducts.map(item => (
                    <div key={item._id} className="bg-[#111827] border border-white/10 rounded-2xl p-4 flex flex-col gap-3 shadow-md">
                      <div className="flex gap-3 items-start">
                        {item.images && item.images.length > 0 ? (
                          <div className="flex -space-x-2">
                            {item.images.slice(0, 2).map((img, idx) => (
                              <img 
                                key={idx} 
                                src={img.url} 
                                alt={item.name} 
                                className={`w-12 h-12 object-cover rounded-xl border-2 border-[#0b0f14] ${idx === 0 ? 'ring-2 ring-orange-500/50' : ''}`}
                                onError={e => { (e.currentTarget as HTMLImageElement).src = "https://images.unsplash.com/photo-1486006920555-c77dce18193b?auto=format&fit=crop&w=100&q=80"; }} 
                              />
                            ))}
                          </div>
                        ) : (
                          <img src={item.imageUrl} alt={item.name} className="w-14 h-14 object-cover rounded-xl border border-white/10 bg-[#0b0f14]" onError={e => { (e.currentTarget as HTMLImageElement).src = "https://images.unsplash.com/photo-1486006920555-c77dce18193b?auto=format&fit=crop&w=100&q=80"; }} />
                        )}
                        <div className="min-w-0 flex-1">
                          <h4 className="font-bold text-white text-sm line-clamp-2">{item.name}</h4>
                          {item.variants && item.variants.length > 0 && (
                            <div className="text-[9px] text-blue-400">
                              {item.variants.length} variant{item.variants.length > 1 ? 's' : ''}
                            </div>
                          )}
                          {item.chassisNumber ? (
                            <span className="text-[10px] font-mono text-orange-400 block truncate">#{item.chassisNumber}</span>
                          ) : (
                            <span className="text-[9px] text-gray-500 italic">No chassis number</span>
                          )}
                          {item.description && (
                            <p className="text-[10px] text-gray-400 line-clamp-1 mt-0.5">{item.description}</p>
                          )}
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 border-t border-white/5 pt-3">
                        {getAvailabilityBadge(item)}
                        <span className="text-xs bg-white/5 text-orange-400 border border-white/10 px-2 py-0.5 rounded-md font-bold">{item.category}</span>
                        <span className="text-sm font-black text-white ml-auto">Ksh {item.price.toLocaleString()}</span>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-gray-400">Stock: <span className={`font-bold ${item.quantity === 0 ? 'text-red-400' : 'text-white'}`}>{item.quantity}</span></span>
                        {item.supplierAvailable && (
                          <span className="text-blue-400">🌍 Supplier</span>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <button onClick={() => startEditMode(item)} className="flex-1 text-xs font-bold px-3 py-2 rounded-xl border border-orange-500/20 bg-orange-500/10 text-orange-400 transition cursor-pointer flex items-center justify-center gap-1">
                          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L6.832 19.82a4.5 4.5 0 0 1-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 0 1 1.13-1.897L16.863 4.487Zm0 0L19.5 7.125" />
                          </svg>
                          Edit
                        </button>
                        <button onClick={() => handleProductDelete(item._id)} className="flex-1 text-xs font-bold px-3 py-2 rounded-xl border border-red-500/20 bg-red-500/10 text-red-400 transition cursor-pointer flex items-center justify-center gap-1">
                          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                          </svg>
                          Delete
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-12 bg-[#111827] border border-white/10 rounded-2xl text-gray-400 text-xs">
                    {searchQuery ? `No products match "${searchQuery}"` : "No components sitting inside the cluster."}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ==================== MODULE 2: ORDER NOTIFICATION FEED ==================== */}
        {activeTab === "orders" && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-white/5 pb-4 sm:pb-6">
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">Live Dispatch Tickets</h1>
                <p className="text-gray-400 text-xs sm:text-sm mt-1">Real-time incoming client checkout store metrics with full lifecycle tracking.</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <span className="bg-orange-500/10 border border-orange-500/20 text-orange-400 text-[10px] font-black px-2.5 py-1 rounded-full">Pending: {counts.pending}</span>
                <span className="bg-blue-500/10 border border-blue-500/20 text-blue-400 text-[10px] font-black px-2.5 py-1 rounded-full">Processed: {counts.processed}</span>
                <span className="bg-purple-500/10 border border-purple-500/20 text-purple-400 text-[10px] font-black px-2.5 py-1 rounded-full">Dispatched: {counts.dispatched}</span>
                <span className="bg-green-500/10 border border-green-500/20 text-green-400 text-[10px] font-black px-2.5 py-1 rounded-full">Delivered: {counts.delivered}</span>
              </div>
            </div>
            
            <div className="space-y-4">
              {orders.length > 0 ? (
                orders.map(order => {
                  const statusConfig = getStatusBadgeConfig(order.status);
                  const nextStatus = getNextStatus(order.status);
                  const progress = getStatusProgress(order.status);
                  const isUpdating = updatingOrderId === order.id;

                  return (
                    <div key={order.id} className={`border rounded-2xl p-4 sm:p-5 shadow-xl transition flex flex-col gap-4 relative overflow-hidden ${order.status === "Pending" ? "bg-[#1f1d1a] border-orange-500/30" : "bg-[#111827] border-white/10"}`}>
                      {order.status === "Pending" && <div className="absolute top-0 left-0 bottom-0 w-1 bg-orange-500" />}
                      
                      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                        <div className="space-y-2 flex-1 w-full">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-[10px] sm:text-[11px] font-bold text-orange-400 bg-orange-500/10 px-2 py-0.5 rounded border border-orange-500/20">#{order.id}</span>
                            <h3 className="font-bold text-sm sm:text-base text-white">{order.customerName}</h3>
                            <span className="text-[11px] text-gray-400 font-medium">• {order.time}</span>
                            
                            <span className={`text-[9px] sm:text-[10px] font-black px-2 py-0.5 rounded uppercase tracking-wider ${
                              order.paymentMethod === "M-Pesa" 
                                ? "bg-green-500/10 border border-green-500/20 text-green-400" 
                                : "bg-blue-500/10 border border-blue-500/20 text-blue-400"
                            }`}>
                              {order.paymentMethod === "M-Pesa" ? "M-Pesa" : "COD"}
                            </span>
                            {order.paymentMethod === "M-Pesa" && (
                              <span className={`text-[9px] font-black px-2 py-0.5 rounded uppercase tracking-wider ${
                                order.paymentStatus === "paid"
                                  ? "bg-green-500/10 border border-green-500/20 text-green-400"
                                  : order.paymentStatus === "failed"
                                    ? "bg-red-500/10 border border-red-500/20 text-red-400"
                                    : "bg-amber-500/10 border border-amber-500/20 text-amber-400"
                              }`}>
                                {order.paymentStatus === "paid" ? "Paid" : order.paymentStatus === "failed" ? "Payment failed" : "Awaiting payment"}
                              </span>
                            )}
                            {order.paymentStatus === "paid" && order.generatedReceipt && (
                              <span className="text-[9px] font-mono font-bold px-2 py-0.5 rounded bg-green-500/10 border border-green-500/20 text-green-400">
                                Receipt {order.generatedReceipt}
                              </span>
                            )}
                          </div>
                          
                          <p className="text-xs sm:text-sm text-gray-300 font-medium">Bought: <span className="text-white font-bold">{order.items}</span></p>
                          
                          <div className="flex flex-col sm:flex-row sm:gap-6 gap-1 text-xs text-gray-400 pt-1 border-t border-white/5 sm:border-0 sm:pt-0">
                            <p>Phone: <span className="text-gray-200 font-mono font-bold">{order.phone}</span></p>
                            <p>Total: <span className="text-orange-400 font-black">Ksh {order.total.toLocaleString()}</span></p>
                            {order.mpesaReceipt && <p>M-Pesa receipt: <span className="text-green-300 font-mono font-bold">{order.mpesaReceipt}</span></p>}
                            {order.generatedReceipt && <p>Store receipt: <span className="text-green-300 font-mono font-bold">{order.generatedReceipt}</span></p>}
                          </div>
                        </div>
                        
                        <div className="shrink-0 w-full md:w-auto flex flex-col sm:flex-row items-center gap-3 border-t border-white/5 pt-3 md:border-0 md:pt-0">
                          {/* Status Badge with Progress Indicator */}
                          <div className="w-full md:w-auto">
                            <div className={`flex items-center gap-2 ${statusConfig.bg} ${statusConfig.border} border px-3 py-2 rounded-xl`}>
                              <span className={`w-2 h-2 rounded-full ${statusConfig.dot} animate-pulse`} />
                              <span className={`text-xs font-bold ${statusConfig.text}`}>{order.status}</span>
                              <span className="text-[10px] text-gray-500 font-mono">({Math.round(progress)}%)</span>
                            </div>
                            {/* Progress bar */}
                            <div className="w-full mt-1.5 h-1 bg-white/5 rounded-full overflow-hidden">
                              <div 
                                className={`h-full transition-all duration-500 ${
                                  order.status === "Delivered" ? "bg-green-500" :
                                  order.status === "Dispatched" ? "bg-purple-500" :
                                  order.status === "Processed" ? "bg-blue-500" : "bg-orange-500"
                                }`}
                                style={{ width: `${progress}%` }}
                              />
                            </div>
                          </div>

                          {/* Action Buttons */}
                          <div className="flex gap-2 w-full md:w-auto">
                            {nextStatus && (
                              <button 
                                onClick={() => updateOrderStatus(order.id, order.mongoId, nextStatus)} 
                                disabled={isUpdating}
                                className="flex-1 md:flex-none bg-white/5 hover:bg-white/10 border border-white/10 text-white text-xs font-extrabold px-4 py-2.5 rounded-xl transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-1.5"
                              >
                                {isUpdating ? (
                                  <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                  </svg>
                                ) : (
                                  <>
                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                                      <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 18.75a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 0 1-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m3 0h1.125a1.125 1.125 0 0 0 1.125-1.125V9.75M8.25 4.5h8.25a2.25 2.25 0 0 1 2.25 2.25v7.5m-15 0h15m-15 0v-7.5A2.25 2.25 0 0 1 5.25 4.5h3" />
                                    </svg>
                                    Mark {nextStatus}
                                  </>
                                )}
                              </button>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Status Flow Indicators */}
                      <div className="flex items-center gap-2 pt-2 border-t border-white/5">
                        {["Pending", "Processed", "Dispatched", "Delivered"].map((stage, index) => {
                          const isCompleted = order.status === stage;
                          const isPast = getStatusProgress(order.status) > ((index + 1) / 4) * 100;
                          const statusColors = {
                            Pending: "text-orange-400",
                            Processed: "text-blue-400",
                            Dispatched: "text-purple-400",
                            Delivered: "text-green-400"
                          };
                          
                          return (
                            <div key={stage} className="flex items-center gap-1.5">
                              <div className={`flex items-center gap-1.5 ${isCompleted || isPast ? statusColors[stage as OrderStatus] : "text-gray-600"}`}>
                                <span className={`w-1.5 h-1.5 rounded-full ${isCompleted || isPast ? "bg-current" : "bg-gray-600"}`} />
                                <span className={`text-[9px] font-bold ${isCompleted || isPast ? "opacity-100" : "opacity-40"}`}>
                                  {stage}
                                </span>
                              </div>
                              {index < 3 && (
                                <span className={`text-[8px] ${isPast ? "text-gray-500" : "text-gray-700"}`}>→</span>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="text-center py-16 bg-[#111827] border border-white/10 rounded-2xl text-gray-400 text-sm font-medium">
                  No order checkout entries registered inside the database ledger.
                </div>
              )}
            </div>
          </div>
        )}

        {/* ==================== MODULE 3: QUOTE REQUESTS ==================== */}
        {activeTab === "quotes" && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-white/5 pb-4 sm:pb-6">
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">Quote Requests</h1>
                <p className="text-gray-400 text-xs sm:text-sm mt-1">Manage customer quote requests for out-of-stock products.</p>
              </div>
              <button 
                onClick={fetchQuoteRequests}
                className="bg-white/5 border border-white/10 hover:bg-white/10 px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2"
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99" />
                </svg>
                Refresh
              </button>
            </div>

            {quoteRequests.length === 0 ? (
              <div className="text-center py-16 bg-[#111827] border border-white/10 rounded-2xl text-gray-400 text-sm font-medium">
                No quote requests yet.
              </div>
            ) : (
              <div className="space-y-4">
                {quoteRequests.map((request: any) => (
                  <div key={request._id} className="bg-[#111827] border border-white/10 rounded-2xl p-4 sm:p-5 shadow-xl transition hover:border-orange-500/20">
                    <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                      <div className="space-y-2 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-bold text-sm sm:text-base text-white">{request.customerName}</h3>
                          <span className={`text-[9px] font-black px-2 py-0.5 rounded uppercase tracking-wider ${
                            request.status === 'pending' ? 'bg-yellow-500/10 border border-yellow-500/20 text-yellow-400' :
                            request.status === 'contacted' ? 'bg-blue-500/10 border border-blue-500/20 text-blue-400' :
                            request.status === 'ordered' ? 'bg-purple-500/10 border border-purple-500/20 text-purple-400' :
                            'bg-green-500/10 border border-green-500/20 text-green-400'
                          }`}>
                            {request.status}
                          </span>
                        </div>
                        <p className="text-xs text-gray-400">
                          Product: <span className="text-white font-bold">{request.productName}</span>
                        </p>
                        <p className="text-xs text-gray-400">
                          Quantity: <span className="text-white font-bold">{request.quantity}</span>
                        </p>
                        <div className="flex flex-wrap gap-3 text-xs text-gray-400">
                          <span>📧 {request.email}</span>
                          <span>📱 {request.phone}</span>
                          <span>📅 {new Date(request.requestedAt).toLocaleString()}</span>
                        </div>
                        {request.message && (
                          <p className="text-xs text-gray-300 bg-[#0b0f14] p-2 rounded-lg mt-1">
                            <span className="text-gray-500">Message:</span> {request.message}
                          </p>
                        )}
                      </div>
                      <div className="shrink-0 w-full md:w-auto flex flex-wrap gap-2">
                        <a
                          href={`https://wa.me/${request.phone.replace(/\D/g, '')}?text=Hello%20${encodeURIComponent(request.customerName)}%2C%20Thank%20you%20for%20your%20quote%20request%20for%20${encodeURIComponent(request.productName)}.%20We%20are%20currently%20checking%20availability%20and%20will%20get%20back%20to%20you%20shortly.`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="bg-green-500/20 hover:bg-green-500/30 border border-green-500/20 text-green-400 text-xs font-bold px-3 py-2 rounded-xl transition cursor-pointer flex items-center gap-1.5"
                        >
                          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                          </svg>
                          WhatsApp
                        </a>
                        {request.status === 'pending' && (
                          <>
                            <button
                              onClick={() => updateQuoteStatus(request._id, request.productId, 'contacted')}
                              className="bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/20 text-blue-400 text-xs font-bold px-3 py-2 rounded-xl transition cursor-pointer flex items-center gap-1.5"
                            >
                              Mark Contacted
                            </button>
                            <button
                              onClick={() => updateQuoteStatus(request._id, request.productId, 'ordered')}
                              className="bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/20 text-purple-400 text-xs font-bold px-3 py-2 rounded-xl transition cursor-pointer flex items-center gap-1.5"
                            >
                              Mark Ordered
                            </button>
                          </>
                        )}
                        {request.status === 'contacted' && (
                          <button
                            onClick={() => updateQuoteStatus(request._id, request.productId, 'ordered')}
                            className="bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/20 text-purple-400 text-xs font-bold px-3 py-2 rounded-xl transition cursor-pointer flex items-center gap-1.5"
                          >
                            Mark Ordered
                          </button>
                        )}
                        {(request.status === 'ordered' || request.status === 'contacted') && (
                          <button
                            onClick={() => updateQuoteStatus(request._id, request.productId, 'fulfilled')}
                            className="bg-green-500/10 hover:bg-green-500/20 border border-green-500/20 text-green-400 text-xs font-bold px-3 py-2 rounded-xl transition cursor-pointer flex items-center gap-1.5"
                          >
                            Mark Fulfilled
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </section>
    </main>
  );
}