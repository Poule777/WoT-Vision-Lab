#ifndef UNICODE
#define UNICODE
#endif
#ifndef _UNICODE
#define _UNICODE
#endif
#ifndef _WIN32_WINNT
#define _WIN32_WINNT 0x0A00
#endif
#define COBJMACROS
#include <windows.h>
#include <stdio.h>
#include <shlobj.h>
#include <shlwapi.h>
#include <dwmapi.h>
#include <WebView2.h>

static const wchar_t title[]=L"WoT Vision Lab 1.3";
static HWND frame;
static ICoreWebView2Controller *controller;
static ICoreWebView2 *web;
static wchar_t page[2048];
static BOOL closing;

static void failure(HRESULT hr) {
    if (closing) return;
    closing=TRUE;
    wchar_t msg[480];
    swprintf(msg,480,L"Не удалось открыть WebView2 (код 0x%08lX).\n"
        L"Откройте WoTVisionLab.html в Edge или Chrome. "
        L"Для запуска EXE нужен Microsoft Edge WebView2 Runtime.\n\n"
        L"WebView2 failed to start. Install Microsoft Edge WebView2 Runtime or open WoTVisionLab.html in your browser.",(unsigned long)hr);
    MessageBoxW(frame,msg,title,MB_OK|MB_ICONWARNING);
    if (frame) PostMessageW(frame,WM_CLOSE,0,0);
}
static void fit(void){
    if(controller && frame && !IsIconic(frame)){
        RECT r;
        if(GetClientRect(frame,&r)) ICoreWebView2Controller_put_Bounds(controller,r);
    }
}
static LRESULT CALLBACK window_proc(HWND w, UINT msg, WPARAM wp, LPARAM lp){
    switch(msg){
    case WM_GETMINMAXINFO:{
        MINMAXINFO *limits=(MINMAXINFO*)lp;
        limits->ptMinTrackSize.x=400; limits->ptMinTrackSize.y=470;
        return 0;
    }
    case WM_SIZE: fit();return 0;
    case WM_MOVE:
        if(controller) ICoreWebView2Controller_NotifyParentWindowPositionChanged(controller);
        return 0;
    case WM_SETFOCUS:
        if(controller) ICoreWebView2Controller_MoveFocus(controller,COREWEBVIEW2_MOVE_FOCUS_REASON_PROGRAMMATIC);
        return 0;
    case WM_DPICHANGED:{
        RECT *r=(RECT*)lp;
        SetWindowPos(w,NULL,r->left,r->top,r->right-r->left,r->bottom-r->top,SWP_NOZORDER|SWP_NOACTIVATE);
        return 0;
    }
    case WM_DESTROY:
        closing=TRUE;
        if(web){ICoreWebView2_Release(web);web=NULL;}
        if(controller){
            ICoreWebView2Controller *old=controller;controller=NULL;
            ICoreWebView2Controller_Close(old);
            ICoreWebView2Controller_Release(old);
        }
        frame=NULL;
        PostQuitMessage(0);
        return 0;
    }
    return DefWindowProcW(w,msg,wp,lp);
}

// These stateless callback objects have process lifetime, including during shutdown.
typedef ICoreWebView2CreateCoreWebView2EnvironmentCompletedHandler EnvHandler;
typedef ICoreWebView2CreateCoreWebView2ControllerCompletedHandler CtrlHandler;
static const GUID iidUnknown={0,0,0,{0xc0,0,0,0,0,0,0,0x46}};
static const GUID iidCtrl={0x6c4819f3,0xc9b7,0x4260,{0x81,0x27,0xc9,0xf5,0xbd,0xe7,0xf6,0x8c}};
static const GUID iidEnv={0x4e8a3389,0xc9d8,0x4bd2,{0xb6,0xb5,0x12,0x4f,0xee,0x6c,0xc1,0x4d}};
#define CALLBACK_IMPL(T,G) \
static ULONG STDMETHODCALLTYPE T##_add(T *self){(void)self;return 2;} \
static ULONG STDMETHODCALLTYPE T##_release(T *self){(void)self;return 1;} \
static HRESULT STDMETHODCALLTYPE T##_query(T *self, REFIID id, void **pp){ \
    if(!pp) return E_POINTER; \
    *pp=NULL; \
    if(!IsEqualIID(id,&iidUnknown) && !IsEqualIID(id,&G))return E_NOINTERFACE; \
    *pp=self; T##_add(self);return S_OK; \
}
CALLBACK_IMPL(EnvHandler,iidEnv)
CALLBACK_IMPL(CtrlHandler,iidCtrl)

static HRESULT STDMETHODCALLTYPE on_controller(CtrlHandler *self,HRESULT hr,ICoreWebView2Controller *created){
    (void)self;
    if(closing)return S_OK;
    if(FAILED(hr)||!created){failure(FAILED(hr)?hr:E_POINTER);return S_OK;}
    controller=created;
    ICoreWebView2Controller_AddRef(controller);
    hr=ICoreWebView2Controller_get_CoreWebView2(controller,&web);
    if(FAILED(hr)||!web){failure(FAILED(hr)?hr:E_POINTER);return S_OK;}
    ICoreWebView2Settings *settings=NULL;
    if(SUCCEEDED(ICoreWebView2_get_Settings(web,&settings)) && settings){
        ICoreWebView2Settings_put_IsStatusBarEnabled(settings,FALSE);
        ICoreWebView2Settings_put_IsWebMessageEnabled(settings,FALSE);
        ICoreWebView2Settings_put_AreHostObjectsAllowed(settings,FALSE);
        ICoreWebView2Settings_Release(settings);
    }
    fit();
    ICoreWebView2Controller_put_IsVisible(controller,TRUE);
    hr=ICoreWebView2_Navigate(web,page);
    if(FAILED(hr)) failure(hr);
    return S_OK;
}
static ICoreWebView2CreateCoreWebView2ControllerCompletedHandlerVtbl ctrlvt={
    CtrlHandler_query,CtrlHandler_add,CtrlHandler_release,on_controller};
static CtrlHandler ctrlcb={&ctrlvt};
static HRESULT STDMETHODCALLTYPE on_environment(EnvHandler *self,HRESULT hr,ICoreWebView2Environment *env){
    (void)self;
    if(closing)return S_OK;
    if(FAILED(hr)||!env){failure(FAILED(hr)?hr:E_POINTER);return S_OK;}
    hr=ICoreWebView2Environment_CreateCoreWebView2Controller(env,frame,&ctrlcb);
    if(FAILED(hr))failure(hr);
    return S_OK;
}
static ICoreWebView2CreateCoreWebView2EnvironmentCompletedHandlerVtbl envvt={
    EnvHandler_query,EnvHandler_add,EnvHandler_release,on_environment};
static EnvHandler envcb={&envvt};

int WINAPI wWinMain(HINSTANCE inst,HINSTANCE prev,PWSTR cmd,int show){
    (void)prev; (void)cmd;
    wchar_t file[MAX_PATH], profile[MAX_PATH];
    DWORD len=GetModuleFileNameW(NULL,file,MAX_PATH), size=(DWORD)(sizeof(page)/sizeof(page[0]));
    if(!len || len>=MAX_PATH || !PathRemoveFileSpecW(file) ||
        !PathAppendW(file,L"WoTVisionLab.html") || !PathFileExistsW(file) ||
        FAILED(UrlCreateFromPathW(file,page,&size,0))){
        MessageBoxW(NULL,L"Извлеките весь архив в короткую папку. WoTVisionLab.html должен лежать рядом с EXE.\n\nExtract the entire archive. Keep WoTVisionLab.html next to the EXE.",title,MB_OK|MB_ICONERROR);
        return 1;
    }
    SetProcessDpiAwarenessContext(DPI_AWARENESS_CONTEXT_PER_MONITOR_AWARE_V2);
    HRESULT hr=CoInitializeEx(NULL,COINIT_APARTMENTTHREADED);
    if(FAILED(hr)){failure(hr);return 2;}
    if(FAILED(SHGetFolderPathW(NULL,CSIDL_LOCAL_APPDATA|CSIDL_FLAG_CREATE,NULL,SHGFP_TYPE_CURRENT,profile)) ||
       !PathAppendW(profile,L"WoTVisionLab")){
        failure(E_ACCESSDENIED);CoUninitialize();return 3;
    }
    WNDCLASSW wc={0};
    wc.hInstance=inst; wc.lpszClassName=L"WoTVisionLabFrame";
    wc.hIcon=LoadIconW(inst,MAKEINTRESOURCEW(101));
    wc.hCursor=LoadCursorW(NULL,IDC_ARROW);
    wc.hbrBackground=(HBRUSH)GetStockObject(BLACK_BRUSH);
    wc.lpfnWndProc=window_proc;
    if(!RegisterClassW(&wc)){CoUninitialize();return 4;}
    frame=CreateWindowExW(0,wc.lpszClassName,title,WS_OVERLAPPEDWINDOW|WS_CLIPCHILDREN,
          CW_USEDEFAULT,CW_USEDEFAULT,1200,810,NULL,NULL,inst,NULL);
    if(!frame){CoUninitialize();return 5;}
    BOOL dark=TRUE;
    DwmSetWindowAttribute(frame,20,&dark,sizeof(dark));
    ShowWindow(frame,show==SW_SHOWDEFAULT||show==SW_SHOWNORMAL||show==SW_SHOW?SW_SHOWMAXIMIZED:show);
    UpdateWindow(frame);
    hr=CreateCoreWebView2EnvironmentWithOptions(NULL,profile,NULL,&envcb);
    if(FAILED(hr)) failure(hr);
    MSG msg;
    while(GetMessageW(&msg,NULL,0,0)>0){
        TranslateMessage(&msg);
        DispatchMessageW(&msg);
    }
    CoUninitialize();
    return 0;
}
