#include "bindings/bindings.h"

#import <UIKit/UIKit.h>
#import <objc/runtime.h>

// «Abrir con imgxplorer» con la app cerrada. iOS entrega el archivo al conectar la escena
// (`UISceneConnectionOptions.URLContexts`), pero tao (la capa de Tauri que habla con iOS) solo
// atiende los que llegan con la app ya abierta (`scene:openURLContexts:`). Aquí, después de que
// tao conecte la escena, se le pasan esos archivos por el mismo camino, y Rust los recibe como
// `RunEvent::Opened` (mobile/plugin/src/lib.rs). Para llegar a la escena de tao se intercepta
// `UISceneConfiguration.delegateClass`, que tao fija con su propia clase antes de conectarla.
// Ver mobile/README_iOS.md.

static void (*imgxOriginalWillConnect)(id, SEL, UIScene *, UISceneSession *, UISceneConnectionOptions *);

static void imgxWillConnect(id self, SEL cmd, UIScene *scene, UISceneSession *session, UISceneConnectionOptions *options) {
	imgxOriginalWillConnect(self, cmd, scene, session, options);
	NSSet<UIOpenURLContext *> *urls = options.URLContexts;
	if (urls.count > 0 && [self respondsToSelector:@selector(scene:openURLContexts:)]) {
		[(id<UISceneDelegate>)self scene:scene openURLContexts:urls];
	}
}

static void (*imgxOriginalSetDelegateClass)(id, SEL, Class);

static void imgxSetDelegateClass(id self, SEL cmd, Class cls) {
	static BOOL hooked = NO;
	if (cls && !hooked) {
		Method m = class_getInstanceMethod(cls, @selector(scene:willConnectToSession:options:));
		if (m) {
			imgxOriginalWillConnect = (void (*)(id, SEL, UIScene *, UISceneSession *, UISceneConnectionOptions *))method_setImplementation(m, (IMP)imgxWillConnect);
			hooked = YES;
		}
	}
	imgxOriginalSetDelegateClass(self, cmd, cls);
}

__attribute__((constructor)) static void imgxHookSceneConnect(void) {
	Method m = class_getInstanceMethod([UISceneConfiguration class], @selector(setDelegateClass:));
	if (m) {
		imgxOriginalSetDelegateClass = (void (*)(id, SEL, Class))method_setImplementation(m, (IMP)imgxSetDelegateClass);
	}
}

int main(int argc, char * argv[]) {
	ffi::start_app();
	return 0;
}
