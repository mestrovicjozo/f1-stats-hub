# Convert seminar.md to seminar.docx using Word COM automation.
# Recognizes: # / ## / ### / paragraph / blank / bullets (*) / numbered (1.) /
# Markdown tables / \newpage / inline `code`, *italic*, **bold**.

param(
    [string]$Md     = "$PSScriptRoot\seminar.md",
    [string]$Output = "$PSScriptRoot\seminar.docx"
)

$ErrorActionPreference = "Stop"

$lines = Get-Content -LiteralPath $Md -Encoding utf8

$word = New-Object -ComObject Word.Application
$word.Visible = $false
$doc = $word.Documents.Add()

# Try to set Croatian language for the whole document
try { $word.Selection.LanguageID = 1050 } catch {}  # 1050 = Croatian

$wdAlignCenter   = 1
$wdStyleHeading1 = -2
$wdStyleHeading2 = -3
$wdStyleHeading3 = -4
$wdStyleNormal   = -1
$wdStyleListBullet = -52
$wdStyleListNumber = -53
$wdPageBreak     = 7

function Apply-InlineRuns($paragraph, $text) {
    # Splits the text into runs handling **bold**, *italic*, `code`
    # Inserts runs into the given paragraph's range.
    $range = $paragraph.Range
    $range.Text = ""
    $pattern = '(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)'
    $parts = [System.Text.RegularExpressions.Regex]::Split($text, $pattern)
    foreach ($p in $parts) {
        if ([string]::IsNullOrEmpty($p)) { continue }
        $sel = $word.Selection
        if ($p -match '^\*\*(.+)\*\*$') {
            $sel.Font.Bold = $true
            $sel.TypeText($Matches[1])
            $sel.Font.Bold = $false
        }
        elseif ($p -match '^\*(.+)\*$') {
            $sel.Font.Italic = $true
            $sel.TypeText($Matches[1])
            $sel.Font.Italic = $false
        }
        elseif ($p -match '^`(.+)`$') {
            $sel.Font.Name = "Consolas"
            $sel.Font.Size = 10
            $sel.TypeText($Matches[1])
            $sel.Font.Name = "Calibri"
            $sel.Font.Size = 11
        }
        else {
            $sel.TypeText($p)
        }
    }
}

function Add-Paragraph($style, $text) {
    $sel = $word.Selection
    $sel.Style = $doc.Styles.Item($style)
    if ($style -eq "Title") {
        $sel.ParagraphFormat.Alignment = $wdAlignCenter
    }
    Apply-InlineRuns $sel.Paragraphs.Item(1) $text
    $sel.TypeParagraph()
}

function Add-HeadingByLevel($level, $text) {
    $styleId = switch ($level) {
        1 { $wdStyleHeading1 }
        2 { $wdStyleHeading2 }
        3 { $wdStyleHeading3 }
        default { $wdStyleHeading3 }
    }
    $sel = $word.Selection
    $sel.Style = $doc.Styles.Item($styleId)
    $sel.TypeText($text)
    $sel.TypeParagraph()
    # Reset to normal so following paragraph doesn't inherit heading
    $sel.Style = $doc.Styles.Item($wdStyleNormal)
}

function Add-Bullet($text) {
    $sel = $word.Selection
    $sel.Style = $doc.Styles.Item($wdStyleListBullet)
    Apply-InlineRuns $sel.Paragraphs.Item(1) $text
    $sel.TypeParagraph()
    $sel.Style = $doc.Styles.Item($wdStyleNormal)
}

function Add-Numbered($text) {
    $sel = $word.Selection
    $sel.Style = $doc.Styles.Item($wdStyleListNumber)
    Apply-InlineRuns $sel.Paragraphs.Item(1) $text
    $sel.TypeParagraph()
    $sel.Style = $doc.Styles.Item($wdStyleNormal)
}

function Add-Normal($text) {
    if ([string]::IsNullOrWhiteSpace($text)) {
        $word.Selection.TypeParagraph()
        return
    }
    $sel = $word.Selection
    $sel.Style = $doc.Styles.Item($wdStyleNormal)
    Apply-InlineRuns $sel.Paragraphs.Item(1) $text
    $sel.TypeParagraph()
}

function Add-Table($rows) {
    # $rows is an array of arrays of cell strings, first row is header
    $rowCount = $rows.Count
    if ($rowCount -eq 0) { return }
    $colCount = $rows[0].Count
    $sel = $word.Selection
    $range = $sel.Range
    $tbl = $doc.Tables.Add($range, $rowCount, $colCount)
    $tbl.Borders.Enable = $true
    for ($r = 0; $r -lt $rowCount; $r++) {
        for ($c = 0; $c -lt $colCount; $c++) {
            $cell = $tbl.Cell(($r + 1), ($c + 1))
            $cell.Range.Text = $rows[$r][$c]
            if ($r -eq 0) {
                $cell.Range.Bold = $true
                $cell.Shading.BackgroundPatternColor = 14215660  # light gray
            }
        }
    }
    # Move cursor past table
    $word.Selection.EndKey(6) | Out-Null  # 6 = wdStory
    $word.Selection.TypeParagraph()
}

# State for tables
$inTable = $false
$tableRows = @()

# Skip front-matter (title page handled separately at the end? No, we render it inline)
$i = 0
while ($i -lt $lines.Count) {
    $line = $lines[$i]

    # End of table
    if ($inTable -and ($line -notmatch '^\s*\|')) {
        Add-Table $tableRows
        $tableRows = @()
        $inTable = $false
    }

    # Table row
    if ($line -match '^\s*\|') {
        # Skip separator rows like |---|---|
        if ($line -match '^\s*\|[\s\-:]+\|') { $i++; continue }
        $cells = $line.Trim().Trim('|').Split('|') | ForEach-Object { $_.Trim() }
        $tableRows += ,$cells
        $inTable = $true
        $i++
        continue
    }

    # Page break marker
    if ($line.Trim() -eq '\newpage') {
        $word.Selection.InsertBreak($wdPageBreak)
        $i++
        continue
    }

    # Headings
    if ($line -match '^###\s+(.*)$') {
        Add-HeadingByLevel 3 $Matches[1]
        $i++; continue
    }
    if ($line -match '^##\s+(.*)$') {
        Add-HeadingByLevel 2 $Matches[1]
        $i++; continue
    }
    if ($line -match '^#\s+(.*)$') {
        Add-HeadingByLevel 1 $Matches[1]
        $i++; continue
    }

    # Bullets
    if ($line -match '^\s*\*\s+(.*)$') {
        Add-Bullet $Matches[1]
        $i++; continue
    }

    # Numbered
    if ($line -match '^\s*\d+\.\s+(.*)$') {
        Add-Numbered $Matches[1]
        $i++; continue
    }

    # Non-breaking-space placeholder line
    if ($line.Trim() -eq '&nbsp;') {
        $word.Selection.TypeParagraph()
        $i++; continue
    }

    # Normal paragraph
    Add-Normal $line
    $i++
}

# Flush remaining table if document ended in one
if ($inTable -and $tableRows.Count -gt 0) {
    Add-Table $tableRows
}

# Save as .docx (format code 16)
$doc.SaveAs2($Output, 16)
$doc.Close()
$word.Quit()
[System.Runtime.InteropServices.Marshal]::ReleaseComObject($word) | Out-Null

Write-Host "Saved: $Output"
