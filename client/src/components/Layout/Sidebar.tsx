import React from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { XMarkIcon } from '@heroicons/react/24/outline';
import {
  ChartBarIcon,
  CalendarIcon,
  BanknotesIcon,
  ArrowPathIcon,
  HomeIcon
} from '@heroicons/react/24/outline';
import { NavLink } from 'react-router-dom';
import { classNames } from '../../utils/helpers';

interface SidebarProps {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
}

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: HomeIcon },
  { name: 'Monthly Tracker', href: '/monthly-tracker', icon: CalendarIcon },
  { name: 'Future Expenses', href: '/future-expenses', icon: BanknotesIcon },
  { name: 'Recurring Transactions', href: '/recurring-transactions', icon: ArrowPathIcon },
];

const Sidebar: React.FC<SidebarProps> = ({ sidebarOpen, setSidebarOpen }) => {
  return (
    <>
      {/* Mobile sidebar */}
      <Transition show={sidebarOpen} as={React.Fragment}>
        <Dialog as="div" className="relative z-50 lg:hidden" onClose={setSidebarOpen}>
          <Transition.Child
            as={React.Fragment}
            enter="transition-opacity ease-linear duration-300"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="transition-opacity ease-linear duration-300"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div className="fixed inset-0 bg-gray-900/80" />
          </Transition.Child>

          <div className="fixed inset-0 flex">
            <Transition.Child
              as={React.Fragment}
              enter="transition ease-in-out duration-300 transform"
              enterFrom="-translate-x-full"
              enterTo="translate-x-0"
              leave="transition ease-in-out duration-300 transform"
              leaveFrom="translate-x-0"
              leaveTo="-translate-x-full"
            >
              <Dialog.Panel className="relative mr-16 flex w-full max-w-xs flex-1">
                <Transition.Child
                  as={React.Fragment}
                  enter="ease-in-out duration-300"
                  enterFrom="opacity-0"
                  enterTo="opacity-100"
                  leave="ease-in-out duration-300"
                  leaveFrom="opacity-100"
                  leaveTo="opacity-0"
                >
                  <div className="absolute left-full top-0 flex w-16 justify-center pt-5">
                    <button
                      type="button"
                      className="-m-2.5 p-2.5"
                      onClick={() => setSidebarOpen(false)}
                    >
                      <span className="sr-only">Close sidebar</span>
                      <XMarkIcon className="h-6 w-6 text-white" aria-hidden="true" />
                    </button>
                  </div>
                </Transition.Child>
                
                <div className="flex grow flex-col gap-y-5 overflow-y-auto bg-white px-6 pb-2">
                  <div className="flex h-16 shrink-0 items-center">
                    <ChartBarIcon className="h-8 w-8 text-primary-600" />
                    <span className="ml-2 text-xl font-bold text-gray-900">YPD Budget</span>
                  </div>
                  <nav className="flex flex-1 flex-col">
                    <ul className="flex flex-1 flex-col gap-y-7">
                      <li>
                        <ul className="-mx-2 space-y-1">
                          {navigation.map((item) => (
                            <li key={item.name}>
                              <NavLink
                                to={item.href}
                                onClick={() => setSidebarOpen(false)}
                                className={({ isActive }) =>
                                  classNames(
                                    isActive
                                      ? 'bg-primary-50 text-primary-600'
                                      : 'text-gray-700 hover:text-primary-600 hover:bg-gray-50',
                                    'group flex gap-x-3 rounded-md p-2 text-sm leading-6 font-semibold'
                                  )
                                }
                              >
                                {({ isActive }) => (
                                  <>
                                    <item.icon
                                      className={classNames(
                                        isActive ? 'text-primary-600' : 'text-gray-400 group-hover:text-primary-600',
                                        'h-6 w-6 shrink-0'
                                      )}
                                      aria-hidden="true"
                                    />
                                    {item.name}
                                  </>
                                )}
                              </NavLink>
                            </li>
                          ))}
                        </ul>
                      </li>
                    </ul>
                  </nav>
                  
                  {/* Buy Me a Coffee Widget - Mobile */}
                  <div className="mt-auto pb-4">
                    <a
                      href="https://buymeacoffee.com/penchalaiah"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center px-3 py-2 bg-yellow-400 hover:bg-yellow-500 text-black text-sm font-medium rounded-lg transition-colors duration-200 shadow-sm hover:shadow-md"
                    >
                      <svg
                        className="w-4 h-4 mr-2"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                      >
                        <path d="M20.216 6.415l-.132-.666c-.119-.598-.388-1.163-.766-1.616a4.14 4.14 0 0 0-1.24-1.039c-.497-.32-1.084-.523-1.739-.606C15.671 2.342 14.896 2.3 14.13 2.3H9.87c-.766 0-1.541.042-2.209.188-.655.083-1.242.286-1.739.606a4.14 4.14 0 0 0-1.24 1.039c-.378.453-.647 1.018-.766 1.616l-.132.666A88.78 88.78 0 0 0 3.5 12c0 1.900.126 3.777.384 5.585l.132.666c.119.598.388 1.163.766 1.616.378.453.88.836 1.24 1.039.497.32 1.084.523 1.739.606.668.146 1.443.188 2.209.188h4.26c.766 0 1.541-.042 2.209-.188.655-.083 1.242-.286 1.739-.606a4.14 4.14 0 0 0 1.24-1.039c.378-.453.647-1.018.766-1.616l.132-.666A88.78 88.78 0 0 0 20.5 12c0-1.9-.126-3.777-.384-5.585z"/>
                        <path d="M7.5 14.25C7.086 14.25 6.75 13.914 6.75 13.5S7.086 12.75 7.5 12.75h9c.414 0 .75.336.75.75s-.336.75-.75.75h-9z"/>
                      </svg>
                      Buy me a coffee
                    </a>
                  </div>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </Dialog>
      </Transition>

      {/* Desktop sidebar */}
      <div className="hidden lg:fixed lg:inset-y-0 lg:z-50 lg:flex lg:w-64 lg:flex-col">
        <div className="flex grow flex-col gap-y-5 overflow-y-auto border-r border-gray-200 bg-white px-6">
          <div className="flex h-16 shrink-0 items-center">
            <ChartBarIcon className="h-8 w-8 text-primary-600" />
            <span className="ml-2 text-xl font-bold text-gray-900">YPD Budget</span>
          </div>
          <nav className="flex flex-1 flex-col">
            <ul className="flex flex-1 flex-col gap-y-7">
              <li>
                <ul className="-mx-2 space-y-1">
                  {navigation.map((item) => (
                    <li key={item.name}>
                      <NavLink
                        to={item.href}
                        className={({ isActive }) =>
                          classNames(
                            isActive
                              ? 'bg-primary-50 text-primary-600'
                              : 'text-gray-700 hover:text-primary-600 hover:bg-gray-50',
                            'group flex gap-x-3 rounded-md p-2 text-sm leading-6 font-semibold'
                          )
                        }
                      >
                        {({ isActive }) => (
                          <>
                            <item.icon
                              className={classNames(
                                isActive ? 'text-primary-600' : 'text-gray-400 group-hover:text-primary-600',
                                'h-6 w-6 shrink-0'
                              )}
                              aria-hidden="true"
                            />
                            {item.name}
                          </>
                        )}
                      </NavLink>
                    </li>
                  ))}
                </ul>
              </li>
            </ul>
          </nav>
          
          {/* Buy Me a Coffee Widget - Desktop */}
          <div className="mt-auto pb-6">
            <a
              href="https://buymeacoffee.com/penchalaiah"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center px-3 py-2 bg-yellow-400 hover:bg-yellow-500 text-black text-sm font-medium rounded-lg transition-colors duration-200 shadow-sm hover:shadow-md"
            >
              <svg
                className="w-4 h-4 mr-2"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="M20.216 6.415l-.132-.666c-.119-.598-.388-1.163-.766-1.616a4.14 4.14 0 0 0-1.24-1.039c-.497-.32-1.084-.523-1.739-.606C15.671 2.342 14.896 2.3 14.13 2.3H9.87c-.766 0-1.541.042-2.209.188-.655.083-1.242.286-1.739.606a4.14 4.14 0 0 0-1.24 1.039c-.378.453-.647 1.018-.766 1.616l-.132.666A88.78 88.78 0 0 0 3.5 12c0 1.900.126 3.777.384 5.585l.132.666c.119.598.388 1.163.766 1.616.378.453.88.836 1.24 1.039.497.32 1.084.523 1.739.606.668.146 1.443.188 2.209.188h4.26c.766 0 1.541-.042 2.209-.188.655-.083 1.242-.286 1.739-.606a4.14 4.14 0 0 0 1.24-1.039c.378-.453.647-1.018.766-1.616l-.132-.666A88.78 88.78 0 0 0 20.5 12c0-1.9-.126-3.777-.384-5.585z"/>
                <path d="M7.5 14.25C7.086 14.25 6.75 13.914 6.75 13.5S7.086 12.75 7.5 12.75h9c.414 0 .75.336.75.75s-.336.75-.75.75h-9z"/>
              </svg>
              Buy me a coffee
            </a>
          </div>
        </div>
      </div>
    </>
  );
};

export default Sidebar;