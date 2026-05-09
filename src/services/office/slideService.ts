import { SlideData, SlideOutline } from '../../types';

export async function getAllSlidesWithText(): Promise<SlideData[]> {
  return PowerPoint.run(async (context) => {
    const slides = context.presentation.slides;
    slides.load('items');
    await context.sync();

    const results: SlideData[] = [];

    for (let i = 0; i < slides.items.length; i++) {
      const slide = slides.items[i];
      slide.shapes.load('items');
      await context.sync();

      const texts: string[] = [];
      for (const shape of slide.shapes.items) {
        if (shape.textFrame) {
          shape.textFrame.textRange.load('text');
          await context.sync();
          const t = shape.textFrame.textRange.text.trim();
          if (t) texts.push(t);
        }
      }

      results.push({
        index: i,
        slideId: slide.id,
        title: texts[0] || `Slide ${i + 1}`,
        content: texts.join('\n'),
      });
    }

    return results;
  });
}

export async function getSlideText(slideIndex: number): Promise<string> {
  return PowerPoint.run(async (context) => {
    const slides = context.presentation.slides;
    slides.load('items');
    await context.sync();

    if (slideIndex >= slides.items.length) return '';

    const slide = slides.items[slideIndex];
    slide.shapes.load('items');
    await context.sync();

    const texts: string[] = [];
    for (const shape of slide.shapes.items) {
      if (shape.textFrame) {
        shape.textFrame.textRange.load('text');
        await context.sync();
        const t = shape.textFrame.textRange.text.trim();
        if (t) texts.push(t);
      }
    }

    return texts.join('\n');
  });
}

export async function createSlidesFromOutline(
  outline: SlideOutline[],
  primaryColor: string,
  titleFont: string,
  bodyFont: string
): Promise<void> {
  for (const item of outline) {
    await PowerPoint.run(async (context) => {
      const newSlide = context.presentation.slides.add();
      // add() may not return the slide reference; reload slides to get it
      const allSlides = context.presentation.slides;
      allSlides.load('items');
      await context.sync();

      const slide = allSlides.items[allSlides.items.length - 1];

      // Title textbox
      const titleBox = slide.shapes.addTextBox(item.title);
      titleBox.left = 50;
      titleBox.top = 40;
      titleBox.width = 620;
      titleBox.height = 60;
      titleBox.textFrame.textRange.font.size = 28;
      titleBox.textFrame.textRange.font.bold = true;
      titleBox.textFrame.textRange.font.color = primaryColor;
      const fontAny = titleBox.textFrame.textRange.font as any;
      fontAny.name = titleFont;
      if (fontAny.nameFarEast !== undefined) {
        fontAny.nameFarEast = titleFont;
      }

      // Body textbox for bullets
      if (item.bullets.length > 0) {
        const bodyText = item.bullets.map(b => '• ' + b).join('\n');
        const bodyBox = slide.shapes.addTextBox(bodyText);
        bodyBox.left = 60;
        bodyBox.top = 120;
        bodyBox.width = 600;
        bodyBox.height = 340;
        bodyBox.textFrame.textRange.font.size = 18;
        const bFontAny = bodyBox.textFrame.textRange.font as any;
        bFontAny.name = bodyFont;
        if (bFontAny.nameFarEast !== undefined) {
          bFontAny.nameFarEast = bodyFont;
        }
      }

      await context.sync();
    });
  }
}

export async function replaceSlideContent(
  slideIndex: number,
  newTitle: string,
  newBody: string,
  primaryColor: string,
  titleFont: string,
  bodyFont: string
): Promise<void> {
  await PowerPoint.run(async (context) => {
    const slides = context.presentation.slides;
    slides.load('items');
    await context.sync();

    if (slideIndex >= slides.items.length) return;

    const slide = slides.items[slideIndex];
    slide.shapes.load('items');
    await context.sync();

    // Delete all existing text shapes
    const shapesToDelete: typeof slide.shapes.items = [];
    for (const shape of slide.shapes.items) {
      if (shape.textFrame) {
        shapesToDelete.push(shape);
      }
    }
    for (const shape of shapesToDelete) {
      shape.delete();
    }
    await context.sync();

    // Add new title
    const titleBox = slide.shapes.addTextBox(newTitle);
    titleBox.left = 50;
    titleBox.top = 40;
    titleBox.width = 620;
    titleBox.height = 60;
    titleBox.textFrame.textRange.font.size = 28;
    titleBox.textFrame.textRange.font.bold = true;
    titleBox.textFrame.textRange.font.color = primaryColor;
    const fontAny = titleBox.textFrame.textRange.font as any;
    fontAny.name = titleFont;
    if (fontAny.nameFarEast !== undefined) {
      fontAny.nameFarEast = titleFont;
    }

    // Add new body
    if (newBody) {
      const bodyBox = slide.shapes.addTextBox(newBody);
      bodyBox.left = 60;
      bodyBox.top = 120;
      bodyBox.width = 600;
      bodyBox.height = 340;
      bodyBox.textFrame.textRange.font.size = 18;
      const bFontAny = bodyBox.textFrame.textRange.font as any;
      bFontAny.name = bodyFont;
      if (bFontAny.nameFarEast !== undefined) {
        bFontAny.nameFarEast = bodyFont;
      }
    }

    await context.sync();
  });
}
