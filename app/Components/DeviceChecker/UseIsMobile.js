import { useState, useEffect } from 'react';

const useIsMobile = (initialValue, onMobileChange) => {
  const [isMobile, setIsMobile] = useState(initialValue);

  useEffect(() => {
    if (onMobileChange) {
      onMobileChange(isMobile);
    }
  }, [isMobile, onMobileChange]);

  return [isMobile, setIsMobile];
};

export default useIsMobile;