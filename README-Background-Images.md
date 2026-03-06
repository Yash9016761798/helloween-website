# Background Images for Horror Stories

## How to Add Your Phone Call Image

1. **Place your phone call image** in the main project directory
2. **Rename it to**: `phone-call-image.jpg` (or update the filename in Stories.html)
3. **Supported formats**: JPG, PNG, GIF, WebP

## Current Background Image Setup

### Modern Horror - "The Last Text Message"
- **Image file**: `phone-call-image.jpg`
- **Effect**: Blurred background with transparent overlay
- **Story**: About mysterious text messages from a missing friend

## How It Works

When you open "The Last Text Message" story:
- ✅ Background image appears behind the story text
- ✅ Image is automatically blurred for readability
- ✅ Dark transparent overlay ensures text is readable
- ✅ Atmospheric notification shows when background loads
- ✅ Background is cleaned up when story is closed

## Adding More Background Images

To add background images to other stories, modify the story object in Stories.html:

```javascript
{
    title: "Your Story Title",
    author: "Author Name",
    category: "Story Category",
    readingTime: "X min",
    backgroundImage: "your-image-filename.jpg", // Add this line
    content: `Your story content here...`
}
```

## Image Recommendations

- **Resolution**: 1920x1080 or higher for best quality
- **Format**: JPG for photos, PNG for graphics with transparency
- **Theme**: Should match the story's atmosphere
- **Content**: Avoid text or busy details that might interfere with story readability

## Testing

1. Add your `phone-call-image.jpg` to the project directory
2. Open `Stories.html` in your browser
3. Click on "Modern Horror" category
4. Select "The Last Text Message" story
5. You should see your phone call image as a blurred background

Enjoy your enhanced horror story experience! 📱👻