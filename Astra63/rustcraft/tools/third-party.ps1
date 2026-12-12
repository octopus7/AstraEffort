# Generate a Windows desktop dependency inventory from the locked Cargo cache.
# Run after creating the distribution directory. Relative output paths start
# at this project's root, independent of the caller's working directory.
[CmdletBinding()]
param(
    [Parameter(Mandatory)]
    [string] $OutputPath
)

$ErrorActionPreference = 'Stop'
$project = Split-Path -Parent $PSScriptRoot
$outputFile = [IO.Path]::GetFullPath([IO.Path]::Combine($project, $OutputPath))
if (-not $outputFile.StartsWith($project + [IO.Path]::DirectorySeparatorChar, [StringComparison]::OrdinalIgnoreCase)) {
    throw 'Choose a destination inside the rustcraft project.'
}
$utf8 = [Text.UTF8Encoding]::new($false, $true)

# Read the JSON as UTF-8 even when Windows PowerShell's console uses a different
# code page. No shell or build command is needed.
$start = [Diagnostics.ProcessStartInfo]::new()
$start.FileName = 'cargo'
$start.Arguments = 'metadata --offline --locked --filter-platform x86_64-pc-windows-msvc --features desktop --format-version 1'
$start.WorkingDirectory = $project
$start.UseShellExecute = $false
$start.RedirectStandardOutput = $true
$start.StandardOutputEncoding = $utf8
$cargo = [Diagnostics.Process]::Start($start)
try {
    $json = $cargo.StandardOutput.ReadToEnd()
    $cargo.WaitForExit()
    if ($cargo.ExitCode -ne 0) { throw "cargo metadata failed with code $($cargo.ExitCode)" }
} finally {
    $cargo.Dispose()
}
$graph = ConvertFrom-Json -InputObject $json
$nodes = @{}
$macros = @{}
foreach ($node in $graph.resolve.nodes) { $nodes[$node.id] = $node }
foreach ($package in $graph.packages) {
    if ($package.targets.kind -contains 'proc-macro') { $macros[$package.id] = $true }
}

# Walk the resolved edges twice. A package used on both paths belongs in the
# target list. A dev dependency can also be reached by a normal dependency.
function Get-DependencyIds([switch] $IncludeBuild) {
    $seen = @{}
    $queue = [Collections.Generic.Queue[string]]::new()
    $queue.Enqueue($graph.resolve.root)
    while ($queue.Count) {
        $id = $queue.Dequeue()
        if ($seen.ContainsKey($id)) { continue }
        $seen[$id] = $true
        foreach ($edge in $nodes[$id].deps) {
            if (-not $IncludeBuild -and $macros[$edge.pkg]) { continue }
            foreach ($kind in $edge.dep_kinds) {
                if ($kind.kind -eq 'dev') { continue }
                if ($kind.kind -eq 'build' -and -not $IncludeBuild) { continue }
                $queue.Enqueue($edge.pkg)
                break
            }
        }
    }
    $seen.Remove($graph.resolve.root)
    return $seen
}
$all = Get-DependencyIds -IncludeBuild
$target = Get-DependencyIds

# Index the text itself, not a license identifier. This keeps distinct
# copyright notices even when multiple crates have the same Cargo expression.
$references = [Collections.Generic.Dictionary[string,string]]::new([StringComparer]::Ordinal)
$texts = [Collections.Generic.List[string]]::new()
$gaps = [Collections.Generic.List[string]]::new()
function Add-PublishedText([string] $FileName, [string] $Content) {
    if ([string]::IsNullOrWhiteSpace($Content)) { throw "Empty file in $label / $FileName" }
    if (-not $references.ContainsKey($Content)) {
        $tag = '[{0:D3}]' -f ($references.Count + 1)
        $references.Add($Content, $tag)
        $texts.Add("$tag $label / $FileName")
        $texts.Add(('-' * 76))
        $texts.Add($Content)
        $texts.Add('')
    }
    return "$($references[$Content]) $FileName"
}

# Ordinal ordering keeps the generated numbering stable across Windows
# PowerShell, PowerShell 7 and different regional settings.
$packages = [Collections.Generic.SortedDictionary[string,object]]::new([StringComparer]::Ordinal)
foreach ($package in $graph.packages) {
    if ($all.ContainsKey($package.id)) {
        $packages.Add("$($package.name) $($package.version) $($package.id)", $package)
    }
}
$inventory = foreach ($package in $packages.Values) {
    $label = "$($package.name) $($package.version)"
    $directory = Split-Path -Parent $package.manifest_path
    $license = $package.license
    if (-not $license) { $license = '(no Cargo license expression)' }
    $files = [Collections.Generic.List[string]]::new()
    if ($package.source -like 'registry+*') {
        # Keep nested notices, including tracing-core's src/spin/LICENSE.
        [string[]] $published = @(Get-ChildItem -LiteralPath $directory -File -Recurse | ForEach-Object FullName)
        [Array]::Sort($published, [StringComparer]::Ordinal)
        foreach ($file in $published) {
            $relative = $file.Substring($directory.Length + 1).Replace('\', '/')
            $named = [IO.Path]::GetFileName($file) -match '^(licen[cs]es?|unlicense|copying|copyright|notices?|patents|third[-_]?party)([._-]|$)'
            $declared = $package.license_file -in @($relative, $file)
            if ($named -or $declared -or $relative -match '(^|/)licen[cs]es/') {
                $content = [IO.File]::ReadAllText($file, $utf8)
                $files.Add((Add-PublishedText $relative $content))
            }
        }
        if ($files.Count -eq 0) {
            # Some crates ship a license statement only inside their README.
            $readme = [IO.Path]::Combine($directory, [string]$package.readme)
            if ($readme -in $published) {
                $body = [IO.File]::ReadAllText($readme, $utf8)
                $section = [regex]::Match($body, '(?ims)^#{1,6}[ \t]+licen[cs]es?[ \t]*\r?$.*?(?=^#{1,6}[ \t]|\z)')
                if ($section.Success) {
                    $files.Add((Add-PublishedText "$($package.readme) (License section)" $section.Value))
                }
            }
            $gaps.Add("$label has no separate license or notice file in its published package.")
        }
    } else {
        $gaps.Add("$label is outside the published registry sources.")
    }
    if ($files.Count -eq 0) { $files.Add('Cargo metadata only') }
    [pscustomobject]@{
        Target = $target.ContainsKey($package.id)
        Summary = "$label    |    $license"
        Sources = '    ' + ($files -join '    ')
    }
}

$lines = @(
    'Tideglass Islands'
    'Third-party Rust dependencies for Windows desktop'
    ('=' * 76)
    ''
    'Source command'
    "cargo $($start.Arguments)"
    ''
    "Cargo resolved $($all.Count) packages for this target after excluding development-only paths."
    'Build dependencies and procedural macros appear separately when used only'
    'at build time. The lists describe the resolved Cargo dependency graph.'
    'Each package version is followed by its Cargo license expression.'
    'Bracketed numbers refer to the published texts below. Identical texts'
    'share one number, with the first source shown above the text.'
    ''
    if ($gaps.Count) {
        'Source notes'
        $gaps
        ''
    }
    foreach ($isTarget in @($true, $false)) {
        $rows = @($inventory | Where-Object Target -eq $isTarget)
        if ($isTarget) { "Windows target packages ($($rows.Count))" }
        else { "Build-time packages ($($rows.Count))" }
        ('-' * 76)
        foreach ($row in $rows) {
            $row.Summary
            $row.Sources
            ''
        }
    }
    "Published license and notice texts ($($references.Count))"
    ('=' * 76)
    ''
    $texts
)
[IO.File]::WriteAllLines($outputFile, [string[]]$lines, $utf8)
Write-Output "Wrote $($all.Count) packages and $($references.Count) distinct texts to $outputFile"
foreach ($gap in $gaps) { Write-Warning $gap }
