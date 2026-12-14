import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AppLayout } from './components/Layout';
import { Login, Welcome } from './pages/Auth';
import { Customers, CustomerPage } from './pages/Lists';
import QuotePage from './pages/QuotePage';
import AddItem from './pages/AddItem';
import Designer from './pages/Designer';
import Preview, { SignPage } from './pages/Preview';
import Visualiser from './pages/Visualiser';
import { PartPage, CustomItemPage } from './pages/ItemForms';
import { Leads, Orders, OrderPage, Reports, Website } from './pages/Sales';
import { Profile, Help, Settings } from './pages/Account';

// Jadeite Quote Builder: the same menus, screens and steps as Framepoint, in the Jadeite design.
export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/welcome/:step" element={<Welcome />} />
      <Route path="/sign/:id" element={<SignPage />} />
      <Route path="/quotes/:qid/add" element={<AddItem />} />
      <Route path="/quotes/:qid/item/:iid" element={<Designer />} />
      <Route path="/quotes/:id/preview" element={<Preview />} />
      <Route path="/quotes/:qid/visualiser/:mid" element={<Visualiser />} />
      <Route element={<AppLayout />}>
        <Route path="/" element={<Navigate to="/customers" replace />} />
        <Route path="/customers" element={<Customers />} />
        <Route path="/customers/:id" element={<CustomerPage />} />
        <Route path="/quotes" element={<Navigate to="/customers" replace />} />
        <Route path="/quotes/:id" element={<QuotePage />} />
        <Route path="/quotes/:qid/parts-shop/:pid" element={<PartPage />} />
        <Route path="/quotes/:qid/parts/:lid" element={<PartPage />} />
        <Route path="/quotes/:qid/custom-items/new" element={<CustomItemPage />} />
        <Route path="/quotes/:qid/custom-items/:lid" element={<CustomItemPage />} />
        <Route path="/leads" element={<Leads />} />
        <Route path="/orders" element={<Orders />} />
        <Route path="/orders/:id" element={<OrderPage />} />
        <Route path="/pulse" element={<Reports />} />
        <Route path="/reports" element={<Navigate to="/pulse" replace />} />
        <Route path="/sales-agent" element={<Website />} />
        <Route path="/website" element={<Navigate to="/sales-agent" replace />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/help" element={<Navigate to="/help/faq" replace />} />
        <Route path="/help/:section" element={<Help />} />
        <Route path="/settings" element={<Settings />} />
      </Route>
      <Route path="*" element={<Navigate to="/customers" replace />} />
    </Routes>
  );
}
