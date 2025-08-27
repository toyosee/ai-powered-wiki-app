import React from 'react'

const Footer = () => {
  return (
      <>
    {/* Footer */}
      <footer className="mt-6 mb-6 w-full text-center text-sm text-gray-600">
        <div className="border-t pt-4">
          <p>
            &copy; {new Date().getFullYear()} Infopedia. Developed by{" "}
            <a
              href="https://github.com/toyosee"
              target="_blank"
              rel="noopener noreferrer"
              className="text-purple-600 font-medium hover:underline"
            >
              Barterverse
            </a>.
          </p>
        </div>
      </footer>
      </>
  )
}

export default Footer