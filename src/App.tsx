import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AppLayout } from './components/Layout';
import { Login, Welcome } from './pages/Auth';
import { Home, Quotes, Customers, CustomerPage } from './pages/Lists';
import QuotePage from './pages/QuotePage';
import AddItem from './pages/AddItem';
import Designer from './pages/Designer';
import Preview, { SignPage } from './pages/Preview';
import Visualiser from './pages/Visualiser';
import { Leads, Orders, OrderPage, Reports, Website } from './pages/Sales';
import { Profile, Help, Settings } from './pages/Account';

// Jadeite Quote Builder: design, price, show, sign and order windows and doors.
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
        <Route path="/" element={<Home />} />
        <Route path="/quotes" element={<Quotes />} />
        <Route path="/quotes/:id" element={<QuotePage />} />
        <Route path="/customers" element={<Customers />} />
        <Route path="/customers/:id" element={<CustomerPage />} />
        <Route path="/leads" element={<Leads />} />
        <Route path="/orders" element={<Orders />} />
        <Route path="/orders/:id" element={<OrderPage />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="/website" element={<Website />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/help" element={<Help />} />
        <Route path="/settings" element={<Settings />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
