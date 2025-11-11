import React, { useState } from 'react';
import { HexColorPicker } from 'react-colorful';
import { 
  Bold, Italic, Underline, Strikethrough, 
  AlignLeft, AlignCenter, AlignRight, AlignJustify,
  List, ListOrdered, Image, Square, Circle, Minus, Type
} from 'lucide-react';
import { Button } from '@/components/ui';
import { AdvancedDesignState, TextElement, AnyElement, ImageElement, ShapeElement } from '@/lib/types';

interface DesignToolbarProps {
  designState: AdvancedDesignState;
  selectedElement?: AnyElement;
  onUpdateElement: (elementId: string, updates: Partial<AnyElement>) => void;
  onAddElement: (element: AnyElement) => void;
  onApplyFontToPage?: (fontFamily: string) => void;
}

export const DesignToolbar: React.FC<DesignToolbarProps> = ({
  designState,
  selectedElement,
  onUpdateElement,
  onAddElement,
  onApplyFontToPage,
}) => {
  const [showColorPicker, setShowColorPicker] = useState<'text' | 'highlight' | null>(null);
  const [showFontSelector, setShowFontSelector] = useState(false);
  const [showPageFontSelector, setShowPageFontSelector] = useState(false);
  const [selectedPageFont, setSelectedPageFont] = useState<string>(designState.fontPairing.body);

  const googleFonts = [
    'Open Sans', 'Roboto', 'Lora', 'Merriweather', 'Playfair Display',
    'Inter', 'Poppins', 'Times New Roman', 'Georgia', 'Garamond',
    'Arial', 'Helvetica', 'Verdana', 'Courier New', 'Comic Sans MS'
  ];

  const isTextElement = selectedElement?.type === 'text';
  const textElement = isTextElement ? selectedElement as TextElement : null;

  const handleFontChange = (font: string) => {
    if (textElement) {
      console.log(`[DesignToolbar] Changing font to: ${font}`);
      onUpdateElement(textElement.id, { fontFamily: font });
      setShowFontSelector(false);
    }
  };

  const handleFontSizeChange = (size: number) => {
    if (textElement) {
      console.log(`[DesignToolbar] Changing font size to: ${size}pt`);
      onUpdateElement(textElement.id, { fontSize: size });
    }
  };

  const toggleFormat = (format: keyof Pick<TextElement, 'bold' | 'italic' | 'underline' | 'strikethrough'>) => {
    if (textElement) {
      const newValue = !textElement[format];
      console.log(`[DesignToolbar] Toggle ${format}: ${newValue}`);
      onUpdateElement(textElement.id, { [format]: newValue });
    }
  };

  const setAlignment = (alignment: TextElement['alignment']) => {
    if (textElement) {
      console.log(`[DesignToolbar] Setting alignment to: ${alignment}`);
      onUpdateElement(textElement.id, { alignment });
    }
  };

  const setHeadingLevel = (level: TextElement['headingLevel']) => {
    if (textElement) {
      console.log(`[DesignToolbar] Setting heading level to: ${level}`);
      const fontSizes = { h1: 32, h2: 24, h3: 18, body: 12 };
      onUpdateElement(textElement.id, { 
        headingLevel: level,
        fontSize: fontSizes[level],
        bold: level !== 'body'
      });
    }
  };

  const handleColorChange = (color: string) => {
    if (textElement) {
      console.log(`[DesignToolbar] Changing color: ${color} (type: ${showColorPicker})`);
      if (showColorPicker === 'text') {
        onUpdateElement(textElement.id, { color });
      } else if (showColorPicker === 'highlight') {
        onUpdateElement(textElement.id, { backgroundColor: color });
      }
    }
  };

  const addNewTextElement = () => {
    const newElement: TextElement = {
      id: `element-${Date.now()}`,
      type: 'text',
      content: 'Double-click to edit this text. You can format it using the toolbar above.',
      position: { x: 100, y: 100 },
      size: { width: 400, height: 120 },
      zIndex: designState.elements.length + 1,
      fontFamily: designState.fontPairing.body,
      fontSize: 14,
      color: designState.colorPalette.text,
      bold: false,
      italic: false,
      underline: false,
      strikethrough: false,
      alignment: 'left',
      lineHeight: 1.5,
      headingLevel: 'body',
      indentLeft: 0,
      indentRight: 0,
    };
    onAddElement(newElement);
  };

  const addImageElement = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = (e: any) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
          const newElement: ImageElement = {
            id: `element-${Date.now()}`,
            type: 'image',
            src: event.target?.result as string,
            alt: file.name,
            position: { x: 100, y: 100 },
            size: { width: 200, height: 200 },
            zIndex: designState.elements.length + 1,
            fit: 'contain',
            scale: 1,
            rotation: 0,
          };
          onAddElement(newElement);
        };
        reader.readAsDataURL(file);
      }
    };
    input.click();
  };

  const addShapeElement = (shapeType: ShapeElement['shapeType']) => {
    const newElement: ShapeElement = {
      id: `element-${Date.now()}`,
      type: 'shape',
      shapeType,
      position: { x: 100, y: 100 },
      size: { width: 100, height: 100 },
      zIndex: designState.elements.length + 1,
      fillColor: designState.colorPalette.accent,
      strokeColor: designState.colorPalette.primary,
      strokeWidth: 2,
    };
    onAddElement(newElement);
  };

  const handleApplyPageFont = () => {
    if (onApplyFontToPage && selectedPageFont) {
      onApplyFontToPage(selectedPageFont);
      setShowPageFontSelector(false);
    }
  };

  return (
    <div className="p-4 space-y-4">
      {/* Helper Message */}
      {!isTextElement && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
          <p className="text-xs text-blue-700">
            <strong>Tip:</strong> Click on a text element in the canvas to enable text formatting controls, or add a new text element below.
          </p>
        </div>
      )}

      {/* Page-Level Font Application */}
      {onApplyFontToPage && (
        <div className="space-y-2 pb-4 border-b border-neutral-200">
          <h3 className="text-xs font-semibold text-neutral-700 uppercase tracking-wide">
            Apply Font to Current Page
          </h3>
          <div className="bg-purple-50 border border-purple-200 rounded-lg p-3">
            <p className="text-xs text-purple-700 mb-2">
              <strong>Page Font:</strong> Apply the same font to all text elements on this page
            </p>
            <div className="space-y-2">
              <div className="relative">
                <button
                  onClick={() => setShowPageFontSelector(!showPageFontSelector)}
                  className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-md text-left hover:bg-neutral-50"
                >
                  {selectedPageFont}
                </button>
                {showPageFontSelector && (
                  <div className="absolute z-10 w-full mt-1 bg-white border border-neutral-200 rounded-md shadow-lg max-h-48 overflow-y-auto">
                    {googleFonts.map(font => (
                      <button
                        key={font}
                        onClick={() => setSelectedPageFont(font)}
                        className={`block w-full px-3 py-2 text-sm text-left hover:bg-primary-50 ${
                          selectedPageFont === font ? 'bg-primary-100 font-medium' : ''
                        }`}
                        style={{ fontFamily: font }}
                      >
                        {font}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <Button
                variant="default"
                size="sm"
                onClick={handleApplyPageFont}
                className="w-full bg-purple-600 hover:bg-purple-700 text-white"
              >
                Apply "{selectedPageFont}" to All Text on Page
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Text Formatting Section */}
      <div className="space-y-2">
        <h3 className="text-xs font-semibold text-neutral-700 uppercase tracking-wide">
          Text Formatting
        </h3>
        
        {/* Font Selector */}
        <div className="relative">
          <button
            onClick={() => setShowFontSelector(!showFontSelector)}
            className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-md text-left hover:bg-neutral-50"
            disabled={!isTextElement}
          >
            {textElement?.fontFamily || 'Select Font'}
          </button>
          {showFontSelector && (
            <div className="absolute z-10 w-full mt-1 bg-white border border-neutral-200 rounded-md shadow-lg max-h-48 overflow-y-auto">
              {googleFonts.map(font => (
                <button
                  key={font}
                  onClick={() => handleFontChange(font)}
                  className="block w-full px-3 py-2 text-sm text-left hover:bg-primary-50"
                  style={{ fontFamily: font }}
                >
                  {font}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Font Size */}
        <div className="flex items-center gap-2">
          <input
            type="range"
            min="8"
            max="72"
            value={textElement?.fontSize || 12}
            onChange={(e) => handleFontSizeChange(Number(e.target.value))}
            className="flex-1"
            disabled={!isTextElement}
          />
          <span className="text-sm font-medium w-12 text-right">
            {textElement?.fontSize || 12}pt
          </span>
        </div>

        {/* Format Buttons */}
        <div className="flex flex-wrap gap-1">
          <Button
            variant={textElement?.bold ? 'default' : 'outline'}
            size="sm"
            onClick={() => toggleFormat('bold')}
            disabled={!isTextElement}
            className="flex-1 min-w-0"
          >
            <Bold className="w-4 h-4" />
          </Button>
          <Button
            variant={textElement?.italic ? 'default' : 'outline'}
            size="sm"
            onClick={() => toggleFormat('italic')}
            disabled={!isTextElement}
            className="flex-1 min-w-0"
          >
            <Italic className="w-4 h-4" />
          </Button>
          <Button
            variant={textElement?.underline ? 'default' : 'outline'}
            size="sm"
            onClick={() => toggleFormat('underline')}
            disabled={!isTextElement}
            className="flex-1 min-w-0"
          >
            <Underline className="w-4 h-4" />
          </Button>
          <Button
            variant={textElement?.strikethrough ? 'default' : 'outline'}
            size="sm"
            onClick={() => toggleFormat('strikethrough')}
            disabled={!isTextElement}
            className="flex-1 min-w-0"
          >
            <Strikethrough className="w-4 h-4" />
          </Button>
        </div>

        {/* Alignment Buttons */}
        <div className="flex gap-1">
          <Button
            variant={textElement?.alignment === 'left' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setAlignment('left')}
            disabled={!isTextElement}
            className="flex-1"
          >
            <AlignLeft className="w-4 h-4" />
          </Button>
          <Button
            variant={textElement?.alignment === 'center' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setAlignment('center')}
            disabled={!isTextElement}
            className="flex-1"
          >
            <AlignCenter className="w-4 h-4" />
          </Button>
          <Button
            variant={textElement?.alignment === 'right' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setAlignment('right')}
            disabled={!isTextElement}
            className="flex-1"
          >
            <AlignRight className="w-4 h-4" />
          </Button>
          <Button
            variant={textElement?.alignment === 'justify' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setAlignment('justify')}
            disabled={!isTextElement}
            className="flex-1"
          >
            <AlignJustify className="w-4 h-4" />
          </Button>
        </div>

        {/* Heading Levels */}
        <div className="grid grid-cols-4 gap-1">
          <Button
            variant={textElement?.headingLevel === 'h1' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setHeadingLevel('h1')}
            disabled={!isTextElement}
            className="text-xs"
          >
            H1
          </Button>
          <Button
            variant={textElement?.headingLevel === 'h2' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setHeadingLevel('h2')}
            disabled={!isTextElement}
            className="text-xs"
          >
            H2
          </Button>
          <Button
            variant={textElement?.headingLevel === 'h3' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setHeadingLevel('h3')}
            disabled={!isTextElement}
            className="text-xs"
          >
            H3
          </Button>
          <Button
            variant={textElement?.headingLevel === 'body' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setHeadingLevel('body')}
            disabled={!isTextElement}
            className="text-xs"
          >
            Body
          </Button>
        </div>

        {/* Color Pickers */}
        <div className="space-y-2">
          <div className="relative">
            <label className="text-xs text-neutral-600 block mb-1">Text Color</label>
            <button
              onClick={() => setShowColorPicker(showColorPicker === 'text' ? null : 'text')}
              className="w-full h-8 rounded border border-neutral-200"
              style={{ backgroundColor: textElement?.color || '#000000' }}
              disabled={!isTextElement}
            />
            {showColorPicker === 'text' && (
              <div className="absolute z-20 mt-1">
                <div className="fixed inset-0" onClick={() => setShowColorPicker(null)} />
                <div className="relative bg-white p-2 rounded shadow-lg">
                  <HexColorPicker 
                    color={textElement?.color || '#000000'} 
                    onChange={handleColorChange}
                  />
                </div>
              </div>
            )}
          </div>

          <div className="relative">
            <label className="text-xs text-neutral-600 block mb-1">Highlight Color</label>
            <button
              onClick={() => setShowColorPicker(showColorPicker === 'highlight' ? null : 'highlight')}
              className="w-full h-8 rounded border border-neutral-200"
              style={{ backgroundColor: textElement?.backgroundColor || 'transparent' }}
              disabled={!isTextElement}
            />
            {showColorPicker === 'highlight' && (
              <div className="absolute z-20 mt-1">
                <div className="fixed inset-0" onClick={() => setShowColorPicker(null)} />
                <div className="relative bg-white p-2 rounded shadow-lg">
                  <HexColorPicker 
                    color={textElement?.backgroundColor || '#ffffff'} 
                    onChange={handleColorChange}
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Line Spacing */}
        <div>
          <label className="text-xs text-neutral-600 block mb-1">Line Spacing</label>
          <select
            value={textElement?.lineHeight || 1.5}
            onChange={(e) => textElement && onUpdateElement(textElement.id, { lineHeight: Number(e.target.value) })}
            className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-md"
            disabled={!isTextElement}
          >
            <option value="1">Single</option>
            <option value="1.15">1.15</option>
            <option value="1.5">1.5</option>
            <option value="2">Double</option>
          </select>
        </div>
      </div>

      {/* Page Elements Section */}
      <div className="space-y-3 pt-4 border-t border-neutral-200">
        <h3 className="text-sm font-semibold text-neutral-800 uppercase tracking-wide flex items-center gap-2">
          <Type className="w-4 h-4 text-blue-600" />
          Add Elements to Canvas
        </h3>
        
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-3">
          <p className="text-xs text-blue-700 font-medium">💡 Quick Start Guide:</p>
          <ul className="text-xs text-blue-600 mt-1 space-y-1">
            <li>• Click "Text" to add editable text blocks</li>
            <li>• Double-click any text to edit it</li>
            <li>• Use toolbar above to format selected text</li>
            <li>• Drag elements to reposition them</li>
          </ul>
        </div>
        
        <div className="grid grid-cols-1 gap-3">
          <Button
            variant="default"
            size="lg"
            onClick={addNewTextElement}
            className="text-sm bg-blue-600 hover:bg-blue-700 text-white py-3 shadow-sm"
          >
            <Type className="w-5 h-5 mr-2" />
            📝 Add Text Block
            <div className="text-xs opacity-80 ml-2">(Double-click to edit)</div>
          </Button>
          
          <div className="grid grid-cols-2 gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={addImageElement}
              className="text-xs"
            >
              <Image className="w-4 h-4 mr-1" />
              Image
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => addShapeElement('rectangle')}
              className="text-xs"
            >
              <Square className="w-4 h-4 mr-1" />
              Box
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
