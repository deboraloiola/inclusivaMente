import type React from 'react';
import type { TemaVisual } from '@inclusivamente/shared';

export interface ModuleTutorConfigStyles {
  mutedColor: string;
  radioAccentColor: string;
  summaryBar: React.CSSProperties;
  savedPill: React.CSSProperties;
  warningBanner: React.CSSProperties;
  getRowStyle: (
    isActive: boolean,
    isDragging: boolean,
    isDropTarget: boolean
  ) => React.CSSProperties;
  getOrderBadgeStyle: (isActive: boolean) => React.CSSProperties;
  getModeTagStyle: (is3d: boolean) => React.CSSProperties;
  getMoveButtonStyle: (disabled: boolean) => React.CSSProperties;
  getSubetapaPillStyle: (selected: boolean) => React.CSSProperties;
  getRadioCardStyle: (selected: boolean, disabled: boolean) => React.CSSProperties;
}

export function createModuleTutorConfigStyles(
  tema: TemaVisual,
  isHighContrast: boolean
): ModuleTutorConfigStyles {
  const mutedColor = isHighContrast
    ? '#D4DCE6'
    : tema === 'gradient-glow'
    ? '#CFC2E8'
    : tema === 'flat'
    ? '#6B5647'
    : tema === 'cartoon'
    ? '#464039'
    : '#525B66';

  const radioAccentColor = isHighContrast
    ? '#FFE838'
    : tema === 'gradient-glow'
    ? '#47C978'
    : tema === 'flat'
    ? '#39A96B'
    : tema === 'cartoon'
    ? '#2E7A26'
    : '#218358';

  const summaryBar: React.CSSProperties = isHighContrast
    ? {
        backgroundColor: '#242A33',
        border: '1.5px solid #FFE838',
        color: '#FAF7F2'
      }
    : tema === 'gradient-glow'
    ? {
        backgroundColor: 'rgba(255, 255, 255, 0.08)',
        border: '1px solid rgba(207, 194, 232, 0.2)',
        color: '#FAF7F2'
      }
    : tema === 'flat'
    ? {
        backgroundColor: '#F4EDE0',
        border: '1.5px solid #E5DAC6',
        color: '#3D2B1F'
      }
    : tema === 'cartoon'
    ? {
        backgroundColor: '#F8EFE0',
        border: '1.5px solid #3E3730',
        color: '#2D2A26'
      }
    : {
        backgroundColor: '#F3ECE2',
        border: '1.5px solid #D8CEBF',
        color: '#2D3138'
      };

  const savedPill: React.CSSProperties = isHighContrast
    ? {
        backgroundColor: '#FFE838',
        color: '#120624'
      }
    : tema === 'gradient-glow'
    ? {
        backgroundColor: 'rgba(71, 201, 120, 0.22)',
        color: '#C7F7D8',
        border: '1px solid rgba(71, 201, 120, 0.45)'
      }
    : tema === 'flat'
    ? {
        backgroundColor: '#DFF5E8',
        color: '#1E5C3B'
      }
    : tema === 'cartoon'
    ? {
        backgroundColor: '#DDF2D8',
        color: '#1F3B1B',
        border: '1.5px solid #2E7A26'
      }
    : {
        backgroundColor: '#DDF0E4',
        color: '#1A593C'
      };

  const warningBanner: React.CSSProperties = isHighContrast
    ? {
        backgroundColor: '#2E2614',
        border: '2px solid #FFE838',
        color: '#FFE838'
      }
    : tema === 'gradient-glow'
    ? {
        backgroundColor: 'rgba(246, 173, 73, 0.16)',
        border: '1.5px solid rgba(246, 173, 73, 0.5)',
        color: '#FDE6BD'
      }
    : tema === 'flat'
    ? {
        backgroundColor: '#FEF3D6',
        border: '1.5px solid #E2BE69',
        color: '#5C4111'
      }
    : tema === 'cartoon'
    ? {
        backgroundColor: '#FDF0CE',
        border: '1.5px solid #8A6218',
        color: '#4A330B'
      }
    : {
        backgroundColor: '#FBF0D9',
        border: '1.5px solid #D9B36C',
        color: '#573F14'
      };

  const getRowStyle = (
    isActive: boolean,
    isDragging: boolean,
    isDropTarget: boolean
  ): React.CSSProperties => {
    if (isHighContrast) {
      return {
        backgroundColor: isDropTarget ? '#244C3D' : isActive ? '#242A33' : '#1B2027',
        border: isDropTarget
          ? '2.5px solid #FFE838'
          : isDragging
          ? '2px dashed #FFE838'
          : `1.5px solid ${isActive ? '#FFE838' : '#657080'}`,
        color: '#FAF7F2',
        opacity: isDragging ? 0.55 : isActive ? 1 : 0.78
      };
    }
    if (tema === 'gradient-glow') {
      return {
        backgroundColor: isDropTarget
          ? 'rgba(71, 201, 120, 0.2)'
          : isActive
          ? 'rgba(255, 255, 255, 0.09)'
          : 'rgba(255, 255, 255, 0.04)',
        border: isDropTarget
          ? '2px solid #47C978'
          : isDragging
          ? '2px dashed #CFC2E8'
          : `1px solid ${isActive ? 'rgba(207, 194, 232, 0.26)' : 'rgba(207, 194, 232, 0.14)'}`,
        color: '#FAF7F2',
        opacity: isDragging ? 0.55 : isActive ? 1 : 0.72
      };
    }
    if (tema === 'flat') {
      return {
        backgroundColor: isDropTarget ? '#DFF5E8' : isActive ? '#F4EDE0' : '#EFE8DA',
        border: isDropTarget
          ? '2px solid #39A96B'
          : isDragging
          ? '2px dashed #8B735B'
          : '1.5px solid #E5DAC6',
        color: '#3D2B1F',
        opacity: isDragging ? 0.55 : isActive ? 1 : 0.72
      };
    }
    if (tema === 'cartoon') {
      return {
        backgroundColor: isDropTarget ? '#DDF2D8' : isActive ? '#F8EFE0' : '#EFE6D7',
        border: isDropTarget
          ? '2px solid #2E7A26'
          : isDragging
          ? '2px dashed #3E3730'
          : `1.5px solid ${isActive ? '#3E3730' : '#9C9082'}`,
        color: '#2D2A26',
        opacity: isDragging ? 0.55 : isActive ? 1 : 0.74
      };
    }
    return {
      backgroundColor: isDropTarget ? '#DDF0E4' : isActive ? '#FAF7F2' : '#F2ECE2',
      border: isDropTarget
        ? '2px solid #218358'
        : isDragging
        ? '2px dashed #525B66'
        : `1.5px solid ${isActive ? '#C9BEB0' : '#D9D0C3'}`,
      color: '#2D3138',
      opacity: isDragging ? 0.55 : isActive ? 1 : 0.74
    };
  };

  const getOrderBadgeStyle = (isActive: boolean): React.CSSProperties => {
    if (isHighContrast) {
      return isActive
        ? { backgroundColor: '#FFE838', color: '#120624' }
        : { backgroundColor: '#2B323D', color: '#D4DCE6', border: '1px solid #657080' };
    }
    if (tema === 'gradient-glow') {
      return isActive
        ? { backgroundColor: '#47C978', color: '#140529' }
        : { backgroundColor: 'rgba(255, 255, 255, 0.12)', color: '#CFC2E8' };
    }
    if (tema === 'flat') {
      return isActive
        ? { backgroundColor: '#39A96B', color: '#FFFDF5' }
        : { backgroundColor: '#E3D9C8', color: '#6B5647' };
    }
    if (tema === 'cartoon') {
      return isActive
        ? { backgroundColor: '#7AD46B', color: '#1F3B1B', border: '1.5px solid #2E7A26' }
        : { backgroundColor: '#E3D9C8', color: '#464039', border: '1.5px solid #8A7F72' };
    }
    return isActive
      ? { backgroundColor: '#218358', color: '#FAF7F2' }
      : { backgroundColor: '#E5DDD0', color: '#525B66' };
  };

  const getModeTagStyle = (is3d: boolean): React.CSSProperties => {
    if (isHighContrast) {
      return {
        backgroundColor: is3d ? '#244C3D' : '#2B323D',
        color: '#FAF7F2',
        border: '1px solid #FFE838'
      };
    }
    if (tema === 'gradient-glow') {
      return {
        backgroundColor: is3d ? 'rgba(128, 207, 243, 0.2)' : 'rgba(207, 194, 232, 0.14)',
        color: is3d ? '#C8EEFF' : '#E2DAF2'
      };
    }
    if (tema === 'flat') {
      return {
        backgroundColor: is3d ? '#D9EFFB' : '#E9E0D0',
        color: is3d ? '#1C5775' : '#5B483A'
      };
    }
    if (tema === 'cartoon') {
      return {
        backgroundColor: is3d ? '#D4ECFA' : '#EAE0CF',
        color: '#2D2A26',
        border: '1px solid #6E655B'
      };
    }
    return {
      backgroundColor: is3d ? '#DDEFF8' : '#EBE3D7',
      color: is3d ? '#1E5470' : '#4C535D'
    };
  };

  const getMoveButtonStyle = (disabled: boolean): React.CSSProperties => {
    if (isHighContrast) {
      return {
        backgroundColor: '#1B2027',
        color: disabled ? '#657080' : '#FFE838',
        border: `1.5px solid ${disabled ? '#454E5C' : '#FFE838'}`
      };
    }
    if (tema === 'gradient-glow') {
      return {
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        color: '#FAF7F2',
        border: '1px solid rgba(207, 194, 232, 0.26)'
      };
    }
    if (tema === 'flat') {
      return {
        backgroundColor: '#FFFDF5',
        color: '#3D2B1F',
        border: '1.5px solid #D6CCB8'
      };
    }
    if (tema === 'cartoon') {
      return {
        backgroundColor: '#FFFDF8',
        color: '#2D2A26',
        border: '1.5px solid #3E3730'
      };
    }
    return {
      backgroundColor: '#F3ECE2',
      color: '#2D3138',
      border: '1.5px solid #C9BEB0'
    };
  };

  const getSubetapaPillStyle = (selected: boolean): React.CSSProperties => {
    if (isHighContrast) {
      return selected
        ? { backgroundColor: '#FFE838', color: '#120624', border: '1.5px solid #FAF7F2' }
        : { backgroundColor: '#1B2027', color: '#FAF7F2', border: '1.5px solid #7E8B9E' };
    }
    if (tema === 'gradient-glow') {
      return selected
        ? { backgroundColor: '#47C978', color: '#140529', border: '1.5px solid #47C978' }
        : {
            backgroundColor: 'rgba(255, 255, 255, 0.08)',
            color: '#FAF7F2',
            border: '1px solid rgba(207, 194, 232, 0.26)'
          };
    }
    if (tema === 'flat') {
      return selected
        ? { backgroundColor: '#39A96B', color: '#FFFDF5', border: '1.5px solid #2D8A57' }
        : { backgroundColor: '#FFFDF5', color: '#3D2B1F', border: '1.5px solid #D6CCB8' };
    }
    if (tema === 'cartoon') {
      return selected
        ? { backgroundColor: '#7AD46B', color: '#1F3B1B', border: '1.5px solid #2E7A26' }
        : { backgroundColor: '#FFFDF8', color: '#2D2A26', border: '1.5px solid #3E3730' };
    }
    return selected
      ? { backgroundColor: '#218358', color: '#FAF7F2', border: '1.5px solid #1A6A46' }
      : { backgroundColor: '#F3ECE2', color: '#2D3138', border: '1.5px solid #C9BEB0' };
  };

  const getRadioCardStyle = (selected: boolean, disabled: boolean): React.CSSProperties => {
    if (isHighContrast) {
      return {
        backgroundColor: selected ? '#244C3D' : '#242A33',
        border: `2px solid ${selected ? '#FFE838' : '#7E8B9E'}`,
        color: '#FAF7F2',
        opacity: disabled ? 0.55 : 1
      };
    }
    if (tema === 'gradient-glow') {
      return {
        backgroundColor: selected ? 'rgba(71, 201, 120, 0.2)' : 'rgba(255, 255, 255, 0.07)',
        border: `2px solid ${selected ? '#47C978' : 'rgba(207, 194, 232, 0.22)'}`,
        color: '#FAF7F2',
        opacity: disabled ? 0.55 : 1
      };
    }
    if (tema === 'flat') {
      return {
        backgroundColor: selected ? '#DFF5E8' : '#F4EDE0',
        border: `2px solid ${selected ? '#39A96B' : '#E5DAC6'}`,
        color: '#3D2B1F',
        opacity: disabled ? 0.58 : 1
      };
    }
    if (tema === 'cartoon') {
      return {
        backgroundColor: selected ? '#DDF2D8' : '#F8EFE0',
        border: `2px solid ${selected ? '#2E7A26' : '#3E3730'}`,
        color: '#2D2A26',
        opacity: disabled ? 0.58 : 1
      };
    }
    return {
      backgroundColor: selected ? '#DDF0E4' : '#FAF7F2',
      border: `2px solid ${selected ? '#218358' : '#C9BEB0'}`,
      color: '#2D3138',
      opacity: disabled ? 0.58 : 1
    };
  };

  return {
    mutedColor,
    radioAccentColor,
    summaryBar,
    savedPill,
    warningBanner,
    getRowStyle,
    getOrderBadgeStyle,
    getModeTagStyle,
    getMoveButtonStyle,
    getSubetapaPillStyle,
    getRadioCardStyle
  };
}
