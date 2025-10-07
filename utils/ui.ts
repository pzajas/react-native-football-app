export const getTeamHeaderBg = (index: number): string | undefined => {
  switch (index) {
    case 1:
      return 'rgba(255, 165, 0, 0.3)';
    case 2:
      return 'rgba(0, 128, 0, 0.2)';
    case 3:
      return 'rgba(173, 216, 230, 0.4)';
    default:
      return undefined;
  }
};
