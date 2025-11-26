import { Route, BrowserRouter as Router, Routes } from "react-router";

import SignIn from "./pages/AuthPages/SignIn";
import Crm from "./pages/Dashboard/Crm";
import { ScrollToTop } from "./components/common/ScrollToTop";
import AppLayout from "./layout/AppLayout";
import Companies from "./pages/Companies/Companies";
import Groups from "./pages/Groups/Groups";
import { CreateLedger } from "./pages/Ledgers/CreateLedger";
import Ledgers from "./pages/Ledgers/Ledgers";
import NotFound from "./pages/OtherPage/NotFound";
import { CreateProduct } from "./pages/Products/CreateProduct";
import Products from "./pages/Products/Products";
import Roles from "./pages/Roles/Roles";
import StockGroups from "./pages/StockGroups/StockGroups";
import TaskList from "./pages/Task/TaskList";
import Users from "./pages/Users/Users";
import CompanySelection from "./pages/CompanySelection/CompanySelection";
import Quotations from "./pages/Quotations";
import QuotationForm from "./pages/Quotations/components/creates/QuotationForm";
import SalesOrders from "./pages/SalesOrders";
import SalesOrderForm from "./pages/SalesOrders/components/creates/SalesOrderForm";
import PurchaseOrders from "./pages/PurchaseOrders";
import PurchaseOrderForm from "./pages/PurchaseOrders/components/creates/PurchaseOrderForm";

export default function App() {
  return (
    <Router>
      <ScrollToTop />
      <Routes>
        {/* Dashboard Layout */}
        <Route element={<AppLayout />}>
          <Route index path="/" element={<Crm />} />
          <Route index path="/roles" element={<Roles />} />
          <Route index path="/users" element={<Users />} />
          <Route index path="/companies" element={<Companies />} />
          <Route index path="/groups" element={<Groups />} />

          <Route path="/products" element={<Products />} />
          <Route index path="/products/create" element={<CreateProduct />} />
          <Route index path="/products/update/:id" element={<CreateProduct />} />
          <Route index path="/products/view/:id" element={<CreateProduct view={true} />} />

          <Route index path="/ledgers" element={<Ledgers />} />
          <Route index path="/ledgers/create" element={<CreateLedger />} />
          <Route index path="/ledgers/update/:id" element={<CreateLedger />} />
          <Route index path="/ledgers/view/:id" element={<CreateLedger view={true} />} />

          <Route index path="/stock-groups" element={<StockGroups />} />
          <Route path="/task-list" element={<TaskList />} />

          <Route path="/quotations" element={<Quotations />} />
          <Route path="/quotations/create" element={<QuotationForm />} />
          <Route path="/quotations/update/:id" element={<QuotationForm />} />
          <Route path="/quotations/view/:id" element={<QuotationForm readOnly />} />

          <Route path="/sales-orders" element={<SalesOrders />} />
          <Route path="/sales-orders/create" element={<SalesOrderForm />} />
          <Route path="/sales-orders/update/:id" element={<SalesOrderForm />} />
          <Route path="/sales-orders/view/:id" element={<SalesOrderForm />} />

          <Route path="/purchase-orders" element={<PurchaseOrders />} />
          <Route path="/purchase-orders/create" element={<PurchaseOrderForm />} />
          <Route path="/purchase-orders/update/:id" element={<PurchaseOrderForm />} />
          <Route path="/purchase-orders/view/:id" element={<PurchaseOrderForm readOnly />} />
        </Route>

        <Route path="/signin" element={<SignIn />} />

        <Route path="*" element={<NotFound />} />
      </Routes>
    </Router>
  );
}

export function RouterApp() {
  return (
    <Router>
      <ScrollToTop />
      <Routes>
        <Route path="*" element={<CompanySelection />} />
      </Routes>
    </Router>
  );
}
