import styled from 'styled-components';
import { Link } from 'react-router-dom';

export const Nav = styled.div`
  background: white;
  height: 40px;
  display: flex;
  justify-content: flex-start;
  align-items: center;
`;

export const NavIcon = styled(Link)`
  height: 40px;
  display: flex;
  display: flex;
  font-size: 2rem;
  align-items: center;
  justify-content: flex-start;
  justify-content: space-between;
`;

export const SidebarNav = styled.nav`
  top: 0;
  gap: 30rem;
  z-index: 10;
  width: 40vh;
  height: 100vh;
  display: flex;
  position: fixed;
  background: white;
  transition: 350ms;
  justify-content: left;
  left: ${({ sidebar }) => (sidebar ? '0' : '-100%')};
`;

export const SidebarBackground = styled.nav`
  background: rgba(0, 0, 0, 0.5);
`;

export const SidebarWrap = styled.div`
  gap: 120px;
  width: 100%;
  display: flex;
  flex-direction: column;
  padding: 16px 20px 16px 20px;
`;

export const SidebarLinks = styled.div`
  gap: 24px;
  display: flex;
  flex-direction: column;
`;
