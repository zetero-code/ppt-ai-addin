export async function getCurrentSlideContext(): Promise<{ index: number; text: string } | null> {
  try {
    return PowerPoint.run(async (context) => {
      const selectedSlides = context.presentation.getSelectedSlides();
      selectedSlides.load('items');
      await context.sync();

      if (selectedSlides.items.length === 0) {
        // Try active slide via preview API
        const presentation = context.presentation as any;
        if (typeof presentation.getActiveSlideOrNullObject === 'function') {
          const activeSlide = presentation.getActiveSlideOrNullObject();
          activeSlide.load('id');
          await context.sync();

          if (!activeSlide.isNullObject) {
            activeSlide.shapes.load('items');
            await context.sync();

            const texts: string[] = [];
            for (const shape of activeSlide.shapes.items) {
              if (shape.textFrame) {
                shape.textFrame.textRange.load('text');
                await context.sync();
                const t = shape.textFrame.textRange.text.trim();
                if (t) texts.push(t);
              }
            }
            return { index: 0, text: texts.join('\n') };
          }
        }
        return null;
      }

      const slide = selectedSlides.items[0];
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

      // Get index
      const allSlides = context.presentation.slides;
      allSlides.load('items');
      await context.sync();

      const slideIndex = allSlides.items.findIndex(s => s.id === slide.id);

      return { index: slideIndex >= 0 ? slideIndex : 0, text: texts.join('\n') };
    });
  } catch {
    return null;
  }
}
