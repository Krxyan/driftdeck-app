using System;
using System.IO;
using System.Reflection;
using System.Diagnostics;
using System.Windows.Forms;
using System.Drawing;
using System.Collections.Generic;
using System.Runtime.InteropServices;
using System.Text;
using Microsoft.Web.WebView2.WinForms;
using Microsoft.Web.WebView2.Core;
[assembly: AssemblyTitle("Driftdeck")]
[assembly: AssemblyProduct("Driftdeck")]
[assembly: AssemblyDescription("Offline Security+ and SOC study dashboard")]
[assembly: AssemblyVersion("4.8.0.0")]
[assembly: AssemblyFileVersion("4.8.0.0")]
internal static class Program {
    [DllImport("kernel32.dll", SetLastError=true)]
    static extern bool SetDefaultDllDirectories(uint flags);
    [STAThread] static void Main(){
        SetDefaultDllDirectories(0x1000);
        Application.EnableVisualStyles();
        Application.SetCompatibleTextRenderingDefault(false);
        using(var guard=new System.Threading.Mutex(true,@"Local\DaywatchStudy-v1",out bool first)){
            if(!first){MessageBox.Show("Driftdeck is already running. Switch to the open window.","Driftdeck");return;}
            try { Start(); } catch (Exception) { Failure(); }
        }
    }
    static void Start(){ Application.Run(new Dashboard()); }
    internal static void Failure(){
        MessageBox.Show("Driftdeck could not start. Extract all files into a new folder. Install or repair Microsoft Edge WebView2 Evergreen Runtime and .NET Framework 4.8 from Microsoft, then reopen the app. You can also open Driftdeck.html in Edge. Its progress is separate.","Driftdeck",MessageBoxButtons.OK,MessageBoxIcon.Warning);
    }
}
internal sealed class Dashboard : Form {
    const string Page="https://daywatch.invalid/";
    readonly WebView2 view=new WebView2();
    readonly HashSet<string> allowed=new HashSet<string>(StringComparer.Ordinal);
    static Stream Resource(string name){return typeof(Dashboard).Assembly.GetManifestResourceStream(name);}
    // A+ videos play in a youtube-nocookie frame. The frame may load only the embeds listed
    // in allow.txt, and only the hosts that player needs are let through to the network.
    // YouTube stops playback after about 40 seconds if its check script on www.google.com
    // (/js/th/) cannot load, so that one path is allowed too.
    const string Player="https://www.youtube-nocookie.com";
    const string Watch="https://www.youtube.com/watch?v=";
    static readonly string[] PlayerHosts={"www.youtube-nocookie.com","i.ytimg.com","yt3.ggpht.com","fonts.gstatic.com","www.gstatic.com","jnn-pa.googleapis.com"};
    static Uri Https(string address){
        Uri uri;
        return Uri.TryCreate(address,UriKind.Absolute,out uri)&&uri.Scheme==Uri.UriSchemeHttps&&uri.IsDefaultPort&&uri.UserInfo.Length==0?uri:null;
    }
    bool PlayerFrame(string address){
        var uri=Https(address);
        return uri!=null&&String.Equals(uri.Host,"www.youtube-nocookie.com",StringComparison.OrdinalIgnoreCase)&&
            uri.AbsolutePath.StartsWith("/embed/",StringComparison.Ordinal)&&allowed.Contains(Player+uri.AbsolutePath);
    }
    static bool PlayerHost(string address){
        var uri=Https(address);
        if(uri==null)return false;
        foreach(var host in PlayerHosts)if(String.Equals(uri.Host,host,StringComparison.OrdinalIgnoreCase))return true;
        if(String.Equals(uri.Host,"www.google.com",StringComparison.OrdinalIgnoreCase))return uri.AbsolutePath.StartsWith("/js/th/",StringComparison.Ordinal);
        return uri.Host.EndsWith(".googlevideo.com",StringComparison.OrdinalIgnoreCase);
    }
    // The player's own YouTube links carry extra parameters. Open the plain watch page if the video is listed.
    string WatchPage(string address){
        var uri=Https(address);
        if(uri==null||!String.Equals(uri.Host,"www.youtube.com",StringComparison.OrdinalIgnoreCase)||uri.AbsolutePath!="/watch")return null;
        foreach(var part in uri.Query.TrimStart('?').Split('&'))
            if(part.StartsWith("v=",StringComparison.Ordinal)&&allowed.Contains(Watch+part.Substring(2)))return Watch+part.Substring(2);
        return null;
    }
    bool full;
    bool returnMax;
    Rectangle restored;
    bool changing;
    protected override void OnLoad(EventArgs e){
        base.OnLoad(e);
        // Use real monitor bounds. Maximizing a borderless window can leave an
        // invisible resize border outside the selected monitor at fractional DPI.
        SetViewport(true);
    }
    void Refit(){
        if(!full || changing || IsDisposed || WindowState==FormWindowState.Minimized)return;
        var target=Screen.FromControl(this).Bounds;
        if(Bounds!=target) Bounds=target;
    }
    void SetViewport(bool value){
        if(full==value || changing || IsDisposed)return;
        changing=true;
        var monitor=Screen.FromControl(this);
        try{
            if(value){
                returnMax=WindowState==FormWindowState.Maximized;
                restored=returnMax?RestoreBounds:Bounds;
                WindowState=FormWindowState.Normal;
                FormBorderStyle=FormBorderStyle.None;
                Bounds=monitor.Bounds;
            }else{
                var area=monitor.WorkingArea;
                WindowState=FormWindowState.Normal;
                FormBorderStyle=FormBorderStyle.Sizable;
                int w=Math.Min(area.Width,Math.Max(restored.Width,390));
                int h=Math.Min(area.Height,Math.Max(restored.Height,440));
                int x=Math.Max(area.Left,Math.Min(restored.X,area.Right-w));
                int y=Math.Max(area.Top,Math.Min(restored.Y,area.Bottom-h));
                Bounds=new Rectangle(x,y,w,h);
                if(returnMax)WindowState=FormWindowState.Maximized;
            }
            full=value;
        }finally{ changing=false; }
        ReportMode();
    }
    async void ReportMode(){
        try{
            var engine=view.CoreWebView2;
            if(!IsDisposed&&engine!=null&&engine.Source==Page){
                await engine.ExecuteScriptAsync(full ? "window.syncDriftScreen?.(true)" : "window.syncDriftScreen?.(false)");
            }
        }catch(InvalidOperationException){}catch(COMException){}
    }
    protected override void WndProc(ref Message m){
        base.WndProc(ref m);
        if((m.Msg==0x007E || m.Msg==0x02E0) && full && IsHandleCreated && !IsDisposed)
            BeginInvoke((Action)Refit);
    }
    public Dashboard(){
        Text="Driftdeck";
        Icon=Icon.ExtractAssociatedIcon(Application.ExecutablePath);
        var screen=Screen.FromPoint(Cursor.Position).WorkingArea;
        AutoScaleMode=AutoScaleMode.None;
        BackColor=Color.FromArgb(24,29,28);
        StartPosition=FormStartPosition.Manual;
        int w=Math.Min(1440,screen.Width*9/10);
        int h=Math.Min(960,screen.Height*9/10);
        Bounds=new Rectangle(screen.X+(screen.Width-w)/2,screen.Y+(screen.Height-h)/2,w,h);
        MinimumSize=new Size(Math.Min(390,screen.Width),Math.Min(440,screen.Height));
        view.KeyDown+=(s,k)=>{
            if(k.KeyCode==Keys.F11&&k.Modifiers==Keys.None){
                k.Handled=true;k.SuppressKeyPress=true;
                BeginInvoke((Action)(()=>SetViewport(!full)));
            }
        };
        Resize+=(s,e)=>{ if(full && !changing && WindowState==FormWindowState.Normal && IsHandleCreated)Refit(); };
        view.Dock=DockStyle.Fill;
        view.AccessibleName="Driftdeck study dashboard";
        Controls.Add(view);
        using(var reader=new StreamReader(Resource("links"))){
            string line;
            while((line=reader.ReadLine())!=null) if(line.StartsWith("https://",StringComparison.Ordinal))allowed.Add(line);
        }
    }
    protected override async void OnShown(EventArgs e){
        base.OnShown(e);
        try{
            var folder=ProfileLocation.Resolve(this);
            if(folder==null){Close();return;}
            if(String.IsNullOrWhiteSpace(CoreWebView2Environment.GetAvailableBrowserVersionString())){Program.Failure();Close();return;}
            var env=await CoreWebView2Environment.CreateAsync(null,folder);
            if(IsDisposed)return;
            await view.EnsureCoreWebView2Async(env);
            if(IsDisposed)return;
            view.AllowExternalDrop=false;
            var core=view.CoreWebView2;
            var settings=core.Settings;
            settings.AreHostObjectsAllowed=false;
            settings.IsWebMessageEnabled=false;
            settings.AreDevToolsEnabled=false;
            settings.AreDefaultScriptDialogsEnabled=false;
            settings.AreDefaultContextMenusEnabled=false;
            settings.IsGeneralAutofillEnabled=false;
            settings.IsPasswordAutosaveEnabled=false;
            settings.IsSwipeNavigationEnabled=false;
            settings.IsZoomControlEnabled=true;
            core.NavigationStarting+=(s,n)=>{n.Cancel=!String.Equals(n.Uri,Page,StringComparison.Ordinal);};
            core.FrameNavigationStarting+=(s,n)=>{n.Cancel=core.Source!=Page||!PlayerFrame(n.Uri);};
            core.PermissionRequested+=(s,p)=>{p.State=CoreWebView2PermissionState.Deny;};
            core.NavigationCompleted+=(s,n)=>{if(n.IsSuccess)ReportMode();};
            core.NewWindowRequested+=(s,n)=>{
                n.Handled=true;
                if(!n.IsUserInitiated||core.Source!=Page)return;
                // Static local destinations only. No native host objects or web messages.
                if(n.Uri==Page+"display/toggle"){BeginInvoke((Action)(()=>SetViewport(!full)));return;}
                if(n.Uri==Page+"display/minimize"){BeginInvoke((Action)(()=>WindowState=FormWindowState.Minimized));return;}
                if(n.Uri==Page+"display/close"){BeginInvoke((Action)Close);return;}
                var link=allowed.Contains(n.Uri)?n.Uri:WatchPage(n.Uri);
                if(link==null)return;
                try{Process.Start(new ProcessStartInfo(link){UseShellExecute=true,Verb="open"});}
                catch(Exception){MessageBox.Show(this,"Unable to open the link. Check your Windows default browser.","Driftdeck");}
            };
            core.DownloadStarting+=(s,d)=>{
                var name=Path.GetFileName(d.ResultFilePath);
                if(core.Source!=Page||!d.DownloadOperation.Uri.StartsWith("blob:"+Page,StringComparison.Ordinal)||
                   !System.Text.RegularExpressions.Regex.IsMatch(name,@"\ADriftdeck-(IR-[0-9]{4}\.(?:md|pdf|json)|(?:P00[1-7]|Q0[1-6])\.(?:md|pdf)|practice-backup\.json|investigation-backup\.json|backup\.json|(?:core1|core2|net)\.json|shift\.txt|notes\.txt|project-[1-6]\.txt|P00[1-7]\.txt|portfolio\.txt|ticket-(?:[1-9]|1[0-4])\.txt)\z")){
                    d.Cancel=true;return;
                }
                // WebView2 blocks synchronous nested message loops inside its event handlers.
                var wait=d.GetDeferral();
                BeginInvoke((Action)(()=>{
                    try{
                        using(var picker=new SaveFileDialog()){
                            picker.FileName=name; picker.AddExtension=true;
                            picker.RestoreDirectory=true;
                            picker.OverwritePrompt=true;
                            string ext=Path.GetExtension(name);
                            picker.Filter=ext==".pdf"?"PDF report|*.pdf":ext==".md"?"Markdown report|*.md":ext==".txt"?"Text document|*.txt":"JSON backup|*.json";
                            if(picker.ShowDialog(this)==DialogResult.OK&&
                               String.Equals(Path.GetExtension(picker.FileName),ext,StringComparison.OrdinalIgnoreCase)){
                                d.ResultFilePath=picker.FileName;d.Handled=true;
                            }else d.Cancel=true;
                        }
                    } catch(Exception){d.Cancel=true;}
                    finally{wait.Complete();}
                }));
            };
            core.AddWebResourceRequestedFilter("*",CoreWebView2WebResourceContext.All,CoreWebView2WebResourceRequestSourceKinds.All);
            core.WebResourceRequested+=(s,r)=>{
                if(r.Request.Uri==Page&&r.Request.Method=="GET"&&r.ResourceContext==CoreWebView2WebResourceContext.Document){
                    r.Response=env.CreateWebResourceResponse(Resource("dashboard"),200,"OK",
                    "Content-Type: text/html; charset=utf-8\r\nCache-Control: no-store\r\nReferrer-Policy: no-referrer\r\nX-Content-Type-Options: nosniff\r\nContent-Security-Policy: frame-ancestors 'none'\r\nPermissions-Policy: camera=(), microphone=(), geolocation=()");
                }
                else if(!r.Request.Uri.StartsWith("blob:"+Page,StringComparison.Ordinal)&&!r.Request.Uri.StartsWith("data:",StringComparison.Ordinal)&&
                        !(core.Source==Page&&PlayerHost(r.Request.Uri))){
                    r.Response=env.CreateWebResourceResponse(null,403,"Forbidden","Cache-Control: no-store");
                }
            };
            core.Navigate(Page);
            view.Focus();
        }catch(Exception){if(!IsDisposed){Program.Failure();Close();}}
    }
}
// Chooses the WebView2 profile folder. The zip build keeps %LOCALAPPDATA%\Daywatch\Profile.
// The Microsoft Store (MSIX) build keeps its own copy in the package's LocalState folder,
// which Windows removes on uninstall. On its first start it copies the zip build's profile
// so saved progress carries over. The original folder is never changed or deleted.
internal static class ProfileLocation {
    [DllImport("kernel32.dll",CharSet=CharSet.Unicode)]
    static extern int GetCurrentPackageFamilyName(ref uint length,StringBuilder name);
    static readonly string Local=Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData);
    internal static readonly string Legacy=Path.Combine(Local,"Daywatch","Profile");
    // Browser caches are rebuilt on demand. Copying them only slows the first start.
    static readonly HashSet<string> Skip=new HashSet<string>(StringComparer.OrdinalIgnoreCase){
        "lockfile","Cache","Code Cache","GPUCache","GrShaderCache","GraphiteDawnCache","DawnCache",
        "DawnGraphiteCache","DawnWebGPUCache","ShaderCache","Crashpad","component_crx_cache","Crash Reports"
    };
    internal static string PackageFamily(){
        try{
            uint length=0;
            if(GetCurrentPackageFamilyName(ref length,null)!=122)return null; // 15700 = not packaged
            var name=new StringBuilder((int)length);
            return GetCurrentPackageFamilyName(ref length,name)==0?name.ToString():null;
        }catch(EntryPointNotFoundException){return null;}
    }
    // Returns null when the app should close without starting.
    internal static string Resolve(IWin32Window owner){
        var family=PackageFamily();
        if(family==null)return Legacy;
        var state=Path.Combine(Local,"Packages",family,"LocalState");
        var profile=Path.Combine(state,"Profile");
        if(Directory.Exists(profile)||!Directory.Exists(Legacy))return profile;
        while(true){
            if(InUse()){
                if(MessageBox.Show(owner,"Close the other Driftdeck window first, then select Retry. Your saved progress will be copied into this version once it is closed.","Driftdeck",MessageBoxButtons.RetryCancel,MessageBoxIcon.Information)!=DialogResult.Retry)return null;
                continue;
            }
            var temp=profile+".importing";
            try{
                if(Directory.Exists(temp))Directory.Delete(temp,true);
                Copy(new DirectoryInfo(Legacy),temp);
                File.WriteAllText(Path.Combine(temp,"Imported from Daywatch.txt"),"Copied from "+Legacy+" on "+DateTime.Now.ToString("u")+". The original folder was not changed.");
                Directory.Move(temp,profile);
                return profile;
            }catch(Exception){
                try{if(Directory.Exists(temp))Directory.Delete(temp,true);}catch(Exception){}
                var answer=MessageBox.Show(owner,"Driftdeck could not copy saved progress from the earlier desktop version. Nothing was changed.\n\nRetry: try again now.\nIgnore: start with an empty profile. You can still restore a backup file from Settings.\nAbort: close Driftdeck.","Driftdeck",MessageBoxButtons.AbortRetryIgnore,MessageBoxIcon.Warning);
                if(answer==DialogResult.Ignore)return profile;
                if(answer!=DialogResult.Retry)return null;
            }
        }
    }
    // WebView2 holds an exclusive lock on this file while the zip build is open.
    static bool InUse(){
        foreach(var file in new[]{Path.Combine(Legacy,"lockfile"),Path.Combine(Legacy,"EBWebView","lockfile")}){
            if(!File.Exists(file))continue;
            try{using(new FileStream(file,FileMode.Open,FileAccess.Read,FileShare.None)){}}
            catch(IOException){return true;}
            catch(UnauthorizedAccessException){return true;}
        }
        return false;
    }
    static void Copy(DirectoryInfo from,string to){
        Directory.CreateDirectory(to);
        foreach(var file in from.GetFiles()){
            if(Skip.Contains(file.Name)||(file.Attributes&FileAttributes.ReparsePoint)!=0)continue;
            file.CopyTo(Path.Combine(to,file.Name),false);
        }
        foreach(var dir in from.GetDirectories()){
            if(Skip.Contains(dir.Name)||(dir.Attributes&FileAttributes.ReparsePoint)!=0)continue;
            Copy(dir,Path.Combine(to,dir.Name));
        }
    }
}
