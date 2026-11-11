import styled from 'styled-components';

export const StyledAbout = styled.div`
  position: fixed;
  top: 0;
  width: 100vw;
  z-index: 11;
  width: 100vw;
  margin: 0;
  padding-bottom: 1rem;
`;

export const StyledAboutHeader = styled.div`
  margin-top: 2rem;
`;

export const StyledSkillsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(6rem, 1fr));
  max-width: 400px;
`;

export const StyledSkillItem = styled.div`
  display: grid;
  place-content: center;
  width: 3rem;
  height: 3rem;
  max-width: 3rem;
  max-height: 3rem;
  border: 1px solid #ededed;
  border-radius: 1rem;
  margin: auto;
`;
