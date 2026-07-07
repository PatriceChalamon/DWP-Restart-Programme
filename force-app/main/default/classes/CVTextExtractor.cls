public class CVTextExtractor {

    public class Request {
        @InvocableVariable(required=true label='Content Version ID')
        public String contentVersionId;
    }

    public class Result {
        @InvocableVariable(label='Extracted CV Text')
        public String cvText;
    }

    @InvocableMethod(
        label='Extract CV Text'
        description='Reads text content from a ContentVersion file and returns it as a plain String for use in AI prompt templates'
    )
    public static List<Result> extractText(List<Request> requests) {
        List<Result> results = new List<Result>();
        for (Request req : requests) {
            Result res = new Result();
            try {
                ContentVersion cv = [
                    SELECT VersionData, Title, FileExtension
                    FROM ContentVersion
                    WHERE Id = :req.contentVersionId
                    WITH USER_MODE
                    LIMIT 1
                ];
                res.cvText = extract(cv);
            } catch (Exception e) {
                res.cvText = '[CV extraction failed: ' + e.getMessage() + ']';
            }
            results.add(res);
        }
        return results;
    }

    private static String extract(ContentVersion cv) {
        String ext = String.isBlank(cv.FileExtension) ? '' : cv.FileExtension.toLowerCase();

        // Plain text formats — decode directly
        if (ext == 'txt' || ext == 'csv' || ext == 'html' || ext == 'htm') {
            return cv.VersionData.toString();
        }

        // Binary formats (PDF, DOCX, RTF) — scan hex for printable ASCII
        return extractPrintableText(cv.VersionData, cv.Title);
    }

    // Converts two hex char codes (as integers) to a byte value 0-255.
    private static Integer hexByte(Integer hi, Integer lo) {
        return hexNibble(hi) * 16 + hexNibble(lo);
    }

    private static Integer hexNibble(Integer c) {
        if (c >= 48 && c <= 57)  return c - 48;       // '0'-'9'
        if (c >= 97 && c <= 102) return c - 87;        // 'a'-'f'
        if (c >= 65 && c <= 70)  return c - 55;        // 'A'-'F'
        return 0;
    }

    // Converts binary blob to hex and extracts runs of printable ASCII characters.
    // Works for text-embedded PDFs and DOCX. Returns a fallback message for
    // scanned-image PDFs that contain no embedded text.
    private static String extractPrintableText(Blob data, String fileName) {
        String hex = EncodingUtil.convertToHex(data);
        // Cap at ~300KB of hex (150KB raw) to stay within Apex heap limits
        Integer cap = Math.min(hex.length(), 300000);

        List<Integer> chars = new List<Integer>();
        Integer prev = -1;

        for (Integer i = 0; i < cap - 1; i += 2) {
            Integer b = hexByte(hex.charAt(i), hex.charAt(i + 1));
            if (b >= 32 && b <= 126) {
                // Printable ASCII
                chars.add(b);
                prev = b;
            } else if (b == 10 || b == 13) {
                // Newline — deduplicate
                if (prev != 10) {
                    chars.add(10);
                    prev = 10;
                }
            } else if (prev != 32 && prev != 10 && prev != -1) {
                // Non-printable — collapse to a single space
                chars.add(32);
                prev = 32;
            }
        }

        String text = String.fromCharArray(chars)
            .replaceAll('[ ]{4,}', '   ')
            .replaceAll('\n{3,}', '\n\n')
            .trim();

        if (text.length() < 50) {
            return '[Unable to extract readable text from "' + fileName + '". '
                + 'The file may be a scanned image PDF with no embedded text. '
                + 'Please re-upload as a .txt or searchable PDF for best results.]';
        }

        return text;
    }
}
