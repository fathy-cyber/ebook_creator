import React, { useRef, useState } from 'react';
import { EbookData, DesignSettings, AdvancedDesignState, AnyElement, TextElement, ImageElement, ShapeElement } from '@/lib/types';
import { Trash2, Lock, Unlock, ZoomIn, ZoomOut, RotateCw, RefreshCcw } from 'lucide-react';

interface DesignCanvasProps {
  designState: AdvancedDesignState;
  designSettings: DesignSettings;
  ebook: EbookData;
  currentChapterIndex: number;
  editMode: 'edit' | 'preview';
  onUpdateElement: (elementId: string, updates: Partial<AnyElement>) => void;
  onSelectElement: (elementId: string | null) => void;
  onDeleteElement: (elementId: string) => void;
}

export const DesignCanvas: React.FC<DesignCanvasProps> = ({
  designState,
  designSettings,
  ebook,
  currentChapterIndex,
  editMode,
  onUpdateElement,
  onSelectElement,
  onDeleteElement,
}) => {
  const canvasRef = useRef<HTMLDivElement>(null);
  const [editingTextId, setEditingTextId] = useState<string | null>(null);
  const [dragging, setDragging] = useState<{ id: string; startX: number; startY: number; offsetX: number; offsetY: number } | null>(null);

  const pageSizeDimensions = {
    '6x9': { width: 450, height: 900 }, // Standard 6x9 ebook with proper margins for readability
    '8.5x11': { width: 550, height: 1100 }, // Letter size with wide margins
    'A4': { width: 500, height: 891 }, // A4 with readable margins
    'A5': { width: 350, height: 630 }, // A5 with appropriate margins
  };

  const pageSize = pageSizeDimensions[designSettings.pageSize];

  const handleMouseDown = (elementId: string, e: React.MouseEvent, currentPosition: { x: number; y: number }) => {
    const isPreviewMode = editMode === 'preview';
    if (isPreviewMode || editingTextId) return;
    
    e.stopPropagation();
    onSelectElement(elementId);
    
    const element = designState.elements.find(el => el.id === elementId);
    if (element?.locked) return;

    setDragging({
      id: elementId,
      startX: e.clientX,
      startY: e.clientY,
      offsetX: currentPosition.x,
      offsetY: currentPosition.y,
    });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!dragging) return;

    const deltaX = e.clientX - dragging.startX;
    const deltaY = e.clientY - dragging.startY;
    
    let newX = dragging.offsetX + deltaX;
    let newY = dragging.offsetY + deltaY;

    // Snap to grid if enabled
    if (designState.snapToGrid) {
      const gridSize = 20;
      newX = Math.round(newX / gridSize) * gridSize;
      newY = Math.round(newY / gridSize) * gridSize;
    }

    onUpdateElement(dragging.id, { position: { x: newX, y: newY } });
  };

  const handleMouseUp = () => {
    setDragging(null);
  };

  const handleTextEdit = (element: TextElement, newContent: string) => {
    onUpdateElement(element.id, { content: newContent });
  };

  const handleElementClick = (elementId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (editMode !== 'preview') {
      onSelectElement(elementId);
    }
  };

  const handleCanvasClick = () => {
    onSelectElement(null);
    setEditingTextId(null);
  };

  const handleTextDoubleClick = (elementId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (editMode !== 'preview') {
      setEditingTextId(elementId);
    }
  };



  const renderImageElement = (element: ImageElement) => {
    const isSelected = designState.selectedElementId === element.id;
    const isPreviewMode = editMode === 'preview';
    const scale = element.scale || 1;
    const rotation = element.rotation || 0;

    const handleZoomIn = (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      const newScale = Math.min((scale || 1) + 0.1, 3);
      onUpdateElement(element.id, { scale: newScale });
    };

    const handleZoomOut = (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      const newScale = Math.max((scale || 1) - 0.1, 0.5);
      onUpdateElement(element.id, { scale: newScale });
    };

    const handleRotate = (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      const newRotation = ((rotation || 0) + 45) % 360;
      onUpdateElement(element.id, { rotation: newRotation });
    };

    const handleReset = (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      onUpdateElement(element.id, { scale: 1, rotation: 0 });
    };

    return (
      <div
        key={element.id}
        style={{
          position: 'absolute',
          left: element.position.x,
          top: element.position.y,
          width: element.size.width,
          height: element.size.height,
          zIndex: element.zIndex,
          cursor: element.locked ? 'default' : isPreviewMode ? 'default' : 'move',
          border: isSelected && !isPreviewMode ? '2px solid #2563eb' : 'none',
          boxShadow: isSelected && !isPreviewMode ? '0 0 0 4px rgba(37, 99, 235, 0.1)' : 'none',
        }}
        onClick={(e) => handleElementClick(element.id, e)}
        onMouseDown={(e) => handleMouseDown(element.id, e, element.position)}
      >
        <img
          src={element.src}
          alt={element.alt}
          style={{
            width: '100%',
            height: '100%',
            objectFit: element.fit,
            transform: `scale(${scale}) rotate(${rotation}deg)`,
            transition: 'transform 0.2s ease',
          }}
        />
        
        {isSelected && !isPreviewMode && (
          <>
            {/* Image Manipulation Toolbar */}
            <div className="absolute -top-10 left-0 flex gap-1 bg-white rounded shadow-lg p-1 z-50 border border-blue-200">
              <button
                onClick={handleZoomIn}
                className="p-1.5 hover:bg-blue-50 rounded transition-colors"
                title="Zoom In"
              >
                <ZoomIn className="w-4 h-4 text-blue-600" />
              </button>
              <button
                onClick={handleZoomOut}
                className="p-1.5 hover:bg-blue-50 rounded transition-colors"
                title="Zoom Out"
              >
                <ZoomOut className="w-4 h-4 text-blue-600" />
              </button>
              <button
                onClick={handleRotate}
                className="p-1.5 hover:bg-blue-50 rounded transition-colors"
                title="Rotate 45°"
              >
                <RotateCw className="w-4 h-4 text-blue-600" />
              </button>
              <button
                onClick={handleReset}
                className="p-1.5 hover:bg-blue-50 rounded transition-colors"
                title="Reset Transform"
              >
                <RefreshCcw className="w-4 h-4 text-orange-600" />
              </button>
              <div className="w-px bg-neutral-200 mx-1" />
              <button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onUpdateElement(element.id, { locked: !element.locked });
                }}
                className="p-1.5 hover:bg-neutral-100 rounded"
                title={element.locked ? 'Unlock' : 'Lock'}
              >
                {element.locked ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
              </button>
              <button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onDeleteElement(element.id);
                }}
                className="p-1.5 hover:bg-red-100 text-red-600 rounded transition-colors"
                title="Delete"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
            
            {/* Scale and Rotation Indicator */}
            <div className="absolute -bottom-6 left-0 bg-blue-600 text-white text-xs px-2 py-1 rounded whitespace-nowrap">
              Scale: {(scale * 100).toFixed(0)}% | Rotation: {rotation}°
            </div>
          </>
        )}
      </div>
    );
  };

  const renderShapeElement = (element: ShapeElement) => {
    const isSelected = designState.selectedElementId === element.id;
    const isPreviewMode = editMode === 'preview';

    const getShapeStyle = (): React.CSSProperties => {
      const baseStyle: React.CSSProperties = {
        width: '100%',
        height: '100%',
        backgroundColor: element.fillColor,
        border: `${element.strokeWidth}px solid ${element.strokeColor}`,
      };

      switch (element.shapeType) {
        case 'circle':
          return { ...baseStyle, borderRadius: '50%' };
        case 'rectangle':
          return { ...baseStyle, borderRadius: '4px' };
        case 'line':
          return { ...baseStyle, height: `${element.strokeWidth}px`, backgroundColor: element.strokeColor, border: 'none' };
        case 'arrow':
          return { ...baseStyle, clipPath: 'polygon(0 50%, 80% 50%, 80% 0, 100% 50%, 80% 100%, 80% 50%)' };
        default:
          return baseStyle;
      }
    };

    return (
      <div
        key={element.id}
        style={{
          position: 'absolute',
          left: element.position.x,
          top: element.position.y,
          width: element.size.width,
          height: element.size.height,
          zIndex: element.zIndex,
          cursor: element.locked ? 'default' : isPreviewMode ? 'default' : 'move',
          border: isSelected && !isPreviewMode ? '2px solid #2563eb' : 'none',
          boxShadow: isSelected && !isPreviewMode ? '0 0 0 4px rgba(37, 99, 235, 0.1)' : 'none',
        }}
        onClick={(e) => handleElementClick(element.id, e)}
        onMouseDown={(e) => handleMouseDown(element.id, e, element.position)}
      >
        <div style={getShapeStyle()} />
        
        {isSelected && !isPreviewMode && (
          <div className="absolute -top-8 left-0 flex gap-1 bg-white rounded shadow-lg p-1 z-50">
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onUpdateElement(element.id, { locked: !element.locked });
              }}
              className="p-1 hover:bg-neutral-100 rounded transition-colors"
              title={element.locked ? 'Unlock' : 'Lock'}
            >
              {element.locked ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
            </button>
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onDeleteElement(element.id);
              }}
              className="p-1 hover:bg-red-100 text-red-600 rounded transition-colors group relative"
              title="Delete element"
            >
              <Trash2 className="w-3 h-3" />
              <div className="absolute top-full left-1/2 transform -translate-x-1/2 mt-1 px-2 py-1 bg-gray-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                Delete
              </div>
            </button>
          </div>
        )}
      </div>
    );
  };

  const renderElement = (element: AnyElement) => {
    switch (element.type) {
      case 'text':
        return renderTextElement(element as TextElement);
      case 'image':
        return renderImageElement(element as ImageElement);
      case 'shape':
        return renderShapeElement(element as ShapeElement);
      default:
        return null;
    }
  };

  // Ebook page styling based on edit mode
  const getCanvasStyle = (): React.CSSProperties => {
    const isPreview = editMode === 'preview';
    
    // Apply global design state colors
    const globalColors = designState.colorPalette || { primary: '#2563eb', secondary: '#64748b', accent: '#f59e0b', background: '#ffffff', text: '#1e293b' };
    
    return {
      width: pageSize.width,
      minHeight: pageSize.height, // Changed from height to minHeight
      backgroundColor: globalColors.background,
      backgroundImage: designState.gridEnabled && !isPreview
        ? 'linear-gradient(#e5e7eb 1px, transparent 1px), linear-gradient(90deg, #e5e7eb 1px, transparent 1px)'
        : 'none',
      backgroundSize: designState.gridEnabled && !isPreview ? '20px 20px' : 'auto',
      position: 'relative',
      boxShadow: isPreview 
        ? '0 0 20px rgba(0, 0, 0, 0.15), 0 8px 32px rgba(0, 0, 0, 0.1)'
        : '0 10px 40px rgba(0, 0, 0, 0.1)',
      overflow: 'visible', // Changed from hidden to visible
      borderRadius: isPreview ? '8px' : '12px',
      // Add subtle paper texture in preview mode
      background: isPreview 
        ? `linear-gradient(135deg, ${globalColors.background} 0%, ${globalColors.background} 50%, ${globalColors.background} 100%)`
        : globalColors.background,
    };
  };

  const renderTextElement = (element: TextElement) => {
    const isSelected = designState.selectedElementId === element.id;
    const isEditing = editingTextId === element.id;
    const isPreviewMode = editMode === 'preview';

    // Enhanced text styling for ebook appearance with proper margins
    // Use global design state as fallback for missing element properties
    const globalFonts = designState.fontPairing || { title: 'Georgia', body: 'Times New Roman', displayName: 'Default' };
    const globalColors = designState.colorPalette || { primary: '#2563eb', secondary: '#64748b', accent: '#f59e0b', background: '#ffffff', text: '#1e293b' };
    
    const textStyle: React.CSSProperties = {
      fontFamily: element.fontFamily || (element.headingLevel === 'h1' ? globalFonts.title : globalFonts.body),
      fontSize: `${element.fontSize}px`,
      color: element.color || (element.headingLevel === 'h1' ? globalColors.primary : globalColors.text),
      backgroundColor: element.backgroundColor || 'transparent',
      fontWeight: element.bold ? 'bold' : isPreviewMode && (element.headingLevel === 'h1' || element.headingLevel === 'h2') ? '600' : '400',
      fontStyle: element.italic ? 'italic' : 'normal',
      textDecoration: `${element.underline ? 'underline' : ''} ${element.strikethrough ? 'line-through' : ''}`.trim(),
      textAlign: element.alignment,
      lineHeight: isPreviewMode ? element.lineHeight * 1.2 : element.lineHeight, // Enhanced reading line height in preview
      // Realistic ebook margins (standard 0.5-0.75 inch margins)
      paddingLeft: `${Math.max(element.indentLeft + 24, 24)}px`, // Minimum 24px left margin
      paddingRight: `${Math.max(element.indentRight + 24, 24)}px`, // Minimum 24px right margin  
      paddingTop: isPreviewMode ? '16px' : '12px',
      paddingBottom: isPreviewMode ? '16px' : '12px',
      width: '100%',
      maxWidth: '100%', // Ensure text doesn't exceed container
      minHeight: '20px',
      overflow: 'visible', // Changed from hidden to visible to prevent content cutoff
      wordWrap: 'break-word',
      whiteSpace: 'pre-wrap',
      boxSizing: 'border-box',
      // Ebook-like text rendering
      textRendering: 'optimizeLegibility',
      fontKerning: 'normal',
      fontFeatureSettings: '"liga" "calt"',
      // Optimal character count per line (50-70 characters for readability)
      hyphens: 'auto',
    };

    return (
      <div
        key={element.id}
        style={{
          position: 'absolute',
          left: element.position.x,
          top: element.position.y,
          width: element.size.width,
          minHeight: Math.max(element.size.height, 30),
          maxHeight: 'none', // Allow text to expand beyond initial size
          zIndex: element.zIndex,
          cursor: element.locked ? 'default' : isPreviewMode ? 'default' : 'move',
          border: isSelected && !isPreviewMode ? '2px solid #2563eb' : 'none',
          boxShadow: isSelected && !isPreviewMode ? '0 0 0 4px rgba(37, 99, 235, 0.1)' : 'none',
          borderRadius: isEditing ? '4px' : '0px',
          overflow: 'visible', // Allow content to show beyond box
        }}
        onClick={(e) => handleElementClick(element.id, e)}
        onDoubleClick={(e) => handleTextDoubleClick(element.id, e)}
        onMouseDown={(e) => handleMouseDown(element.id, e, element.position)}
      >
        {isEditing ? (
          <div className="w-full h-auto min-h-full">
            <textarea
              value={element.content}
              onChange={(e) => handleTextEdit(element, e.target.value)}
              onBlur={() => setEditingTextId(null)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                  setEditingTextId(null);
                }
              }}
              style={{
                ...textStyle,
                border: '2px solid #2563eb',
                outline: 'none',
                resize: 'none',
                backgroundColor: '#ffffff',
                fontFamily: element.fontFamily || (element.headingLevel === 'h1' ? globalFonts.title : globalFonts.body),
                padding: '12px',
                lineHeight: element.lineHeight,
                minHeight: '120px',
                height: 'auto',
                overflow: 'visible',
                whiteSpace: 'pre-wrap',
                wordWrap: 'break-word',
              }}
              autoFocus
              className="w-full"
              placeholder="Type your text here... (Double-click to edit, Ctrl+Enter to finish)"
            />
            <div className="absolute -top-6 left-0 bg-blue-600 text-white text-xs px-2 py-1 rounded text-nowrap">
              Editing... (Ctrl+Enter to finish)
            </div>
          </div>
        ) : (
          <div style={textStyle} className={`${!isPreviewMode ? 'cursor-pointer' : 'select-none'} w-full h-auto min-h-full`}>
            <div className="whitespace-pre-wrap break-words" style={{ maxWidth: '100%' }}>
              {element.content || 'Double-click to edit text...'}
            </div>
            {!isPreviewMode && (
              <div className="absolute -bottom-6 left-0 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 hover:opacity-100 transition-opacity text-nowrap">
                Double-click to edit
              </div>
            )}
          </div>
        )}
        
        {isSelected && !isPreviewMode && !isEditing && (
          <div className="absolute -top-8 left-0 flex gap-1 bg-white rounded shadow-lg p-1 border z-50">
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onUpdateElement(element.id, { locked: !element.locked });
              }}
              className="p-1 hover:bg-neutral-100 rounded transition-colors"
              title={element.locked ? 'Unlock' : 'Lock'}
            >
              {element.locked ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
            </button>
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onDeleteElement(element.id);
              }}
              className="p-1 hover:bg-red-100 text-red-600 rounded transition-colors group relative"
              title="Delete element"
            >
              <Trash2 className="w-3 h-3" />
              <div className="absolute top-full left-1/2 transform -translate-x-1/2 mt-1 px-2 py-1 bg-gray-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                Delete
              </div>
            </button>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="flex justify-center items-start">
      {/* Ebook Page Container */}
      <div className="bg-gradient-to-br from-gray-100 to-gray-200 p-8 rounded-2xl shadow-2xl">
        <div
          ref={canvasRef}
          onClick={handleCanvasClick}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          style={getCanvasStyle()}
        >
        {/* Render elements sorted by zIndex */}
        {designState.elements
          .sort((a, b) => a.zIndex - b.zIndex)
          .map(element => renderElement(element))}

        {/* Empty state */}
        {designState.elements.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center text-neutral-400">
              <p className="text-lg font-medium">Empty Canvas</p>
              <p className="text-sm">Add elements from the left sidebar to get started</p>
            </div>
          </div>
        )}

        {/* Page info overlay - hide in preview mode */}
        {editMode !== 'preview' && (
          <div className="absolute bottom-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-2 rounded-lg shadow-sm text-xs text-neutral-600">
            {ebook.chapters[currentChapterIndex]?.title || `Chapter ${currentChapterIndex + 1}`} | Page {currentChapterIndex + 1} | {designSettings.pageSize}
          </div>
        )}
        </div>
      </div>
    </div>
  );
};
