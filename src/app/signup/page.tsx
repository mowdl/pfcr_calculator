import { GalleryVerticalEnd } from "lucide-react"

import { SignupForm } from "@/components/signup-form"
import { Logo } from "@/components/logo"

export default function SignupPage() {
  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      <div className="flex flex-col gap-4 p-6 md:p-10">
        <div className="flex justify-center gap-2 md:justify-start">
          <a href="#" className="flex items-center gap-2 font-medium">
            <Logo className="h-6 w-auto sm:h-7" />
          </a>
        </div>
        <div className="flex flex-1 items-center justify-center">
          <div className="w-full max-w-xs">
            <SignupForm />
          </div>
        </div>
      </div>
      <div className="bg-black mr-24 relative hidden lg:flex items-center bg-[url('/rodeo-black-and-glass.png')] bg-contain bg-center bg-no-repeat">
        {/* <video autoPlay loop playsInline muted preload="metadata" className="w-full h-full object-bottom">
          <source src="/home-header-video.webm" type="video/webm"></source>
        </video> */}
        <div className="font-extrabold leading-tight w-full px-[5vw] text-center lg:text-2xl xl:text-4xl">
          From Challenge to Profit. Your Path Starts Here.
        </div>
      </div>
    </div>
  )
}


