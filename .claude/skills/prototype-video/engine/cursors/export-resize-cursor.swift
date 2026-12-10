// The left-right resize cursor (Chrome draws ew-resize and col-resize with NSCursor.resizeLeftRight).
// Its bitmap tops out at 48px, so this renders the system cursor.pdf at 10x with the shadow from its info.plist.
// swift export-resize-cursor.swift  (writes resize-pdf.png; rename to resize.png)
import AppKit
let D = "/System/Library/Frameworks/ApplicationServices.framework/Versions/A/Frameworks/HIServices.framework/Versions/A/Resources/cursors/resizeleftright/cursor.pdf"
let doc = CGPDFDocument(URL(fileURLWithPath: D) as CFURL)!
let page = doc.page(at: 1)!
let box = page.getBoxRect(.mediaBox)
print("pdf box", box)
let s: CGFloat = 10
let W = Int(24 * s), H = Int(24 * s)
let cs = CGColorSpace(name: CGColorSpace.sRGB)!
let ctx = CGContext(data: nil, width: W, height: H, bitsPerComponent: 8, bytesPerRow: 0, space: cs, bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)!
ctx.interpolationQuality = .high
// Shadow in device px: blur 1.8pt, 1pt down, black at 65%.
ctx.setShadow(offset: CGSize(width: 0, height: -1 * s), blur: 1.8 * s, color: CGColor(srgbRed: 0, green: 0, blue: 0, alpha: 0.65))
ctx.scaleBy(x: CGFloat(W) / box.width, y: CGFloat(H) / box.height)
ctx.translateBy(x: -box.origin.x, y: -box.origin.y)
ctx.beginTransparencyLayer(auxiliaryInfo: nil); ctx.drawPDFPage(page); ctx.endTransparencyLayer()
let img = ctx.makeImage()!
let rep = NSBitmapImageRep(cgImage: img)
try! rep.representation(using: .png, properties: [:])!.write(to: URL(fileURLWithPath: "resize-pdf.png"))
print("wrote", W, H)
